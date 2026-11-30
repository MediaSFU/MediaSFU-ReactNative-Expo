/**
 * Expo config plugin: native screen sharing (and the settings virtual backgrounds need) for mediasfu-reactnative-expo.
 *
 * Android
 *   - FOREGROUND_SERVICE + FOREGROUND_SERVICE_MEDIA_PROJECTION (Android 14 needs them before react-native-webrtc's
 *     media-projection foreground service may start; the SDK switches that service on at runtime).
 *   - `virtualBackground: false` writes `mediasfuVirtualBackground=false` to gradle.properties, which leaves the
 *     ML Kit segmentation model (about 4.5 MB) out of the app.
 *
 * iOS
 *   - A ReplayKit Broadcast Upload Extension target (default name `MediaSFUBroadcast`) built from the SDK's
 *     native/ios/BroadcastExtension sources, embedded in the app.
 *   - An app group shared by the app and the extension (default `group.<bundleIdentifier>.mediasfu`), added to both
 *     entitlement files.
 *   - Info.plist: RTCAppGroupIdentifier and RTCScreenSharingExtension, which react-native-webrtc and the SDK read.
 *   - EAS Build: declares the extension under extra.eas.build.experimental.ios.appExtensions so credentials are made
 *     for it too.
 *
 * Needs a development build (`npx expo prebuild` / `eas build`). Expo Go cannot load the native code, so screen
 * sharing and virtual backgrounds are unavailable there; the SDK reports that instead of crashing.
 *
 * Props: { appGroup?, extensionName?, extensionBundleIdentifier?, deploymentTarget?, virtualBackground? }
 */
const fs = require('fs');
const path = require('path');
const {
  AndroidConfig,
  createRunOncePlugin,
  withDangerousMod,
  withEntitlementsPlist,
  withGradleProperties,
  withInfoPlist,
  withXcodeProject,
} = require('expo/config-plugins');

const DEFAULT_EXTENSION_NAME = 'MediaSFUBroadcast';
const EXTENSION_SOURCES = [
  'SampleHandler.swift',
  'BroadcastSocketConnection.swift',
  'BroadcastSampleUploader.swift',
  'DarwinNotifications.swift',
];

const resolveOptions = (config, props = {}) => {
  const bundleId = config.ios && config.ios.bundleIdentifier;
  const extensionName = props.extensionName || DEFAULT_EXTENSION_NAME;
  return {
    bundleId,
    extensionName,
    extensionBundleId: props.extensionBundleIdentifier || (bundleId ? `${bundleId}.${extensionName}` : undefined),
    appGroup: props.appGroup || (bundleId ? `group.${bundleId}.mediasfu` : undefined),
    deploymentTarget: props.deploymentTarget || '14.0',
    virtualBackground: props.virtualBackground !== false,
  };
};

const sourceDir = () => {
  // The extension sources ship inside this package.
  const candidates = [
    path.join(__dirname, '..', 'native', 'ios', 'BroadcastExtension'),
  ];
  try {
    candidates.push(path.join(path.dirname(require.resolve('mediasfu-reactnative-expo/package.json')), 'native', 'ios', 'BroadcastExtension'));
  } catch (error) {
    // Running from the SDK repository itself.
  }
  const found = candidates.find((dir) => fs.existsSync(path.join(dir, 'SampleHandler.swift')));
  if (!found) {
    throw new Error('mediasfu-reactnative-expo: native/ios/BroadcastExtension not found; reinstall the package.');
  }
  return found;
};

function withAndroidScreenShare(config, options) {
  config = AndroidConfig.Permissions.withPermissions(config, [
    'android.permission.FOREGROUND_SERVICE',
    'android.permission.FOREGROUND_SERVICE_MEDIA_PROJECTION',
  ]);
  if (!options.virtualBackground) {
    config = withGradleProperties(config, (mod) => {
      mod.modResults = mod.modResults.filter((item) => !(item.type === 'property' && item.key === 'mediasfuVirtualBackground'));
      mod.modResults.push({ type: 'property', key: 'mediasfuVirtualBackground', value: 'false' });
      return mod;
    });
  }
  return config;
}

function withIosInfo(config, options) {
  config = withInfoPlist(config, (mod) => {
    mod.modResults.RTCAppGroupIdentifier = options.appGroup;
    mod.modResults.RTCScreenSharingExtension = options.extensionBundleId;
    return mod;
  });
  config = withEntitlementsPlist(config, (mod) => {
    const key = 'com.apple.security.application-groups';
    const groups = Array.isArray(mod.modResults[key]) ? mod.modResults[key] : [];
    if (!groups.includes(options.appGroup)) groups.push(options.appGroup);
    mod.modResults[key] = groups;
    return mod;
  });
  return config;
}

function withExtensionFiles(config, options) {
  return withDangerousMod(config, [
    'ios',
    async (mod) => {
      const iosRoot = mod.modRequest.platformProjectRoot;
      const target = path.join(iosRoot, options.extensionName);
      fs.mkdirSync(target, { recursive: true });
      const from = sourceDir();
      for (const file of EXTENSION_SOURCES) {
        fs.copyFileSync(path.join(from, file), path.join(target, file));
      }
      const plist = fs.readFileSync(path.join(from, 'Info.plist'), 'utf8').replace(/MEDIASFU_APP_GROUP/g, options.appGroup);
      fs.writeFileSync(path.join(target, 'Info.plist'), plist);
      const entitlements = fs
        .readFileSync(path.join(from, 'BroadcastExtension.entitlements'), 'utf8')
        .replace(/MEDIASFU_APP_GROUP/g, options.appGroup);
      fs.writeFileSync(path.join(target, `${options.extensionName}.entitlements`), entitlements);
      return mod;
    },
  ]);
}

function withExtensionTarget(config, options) {
  return withXcodeProject(config, (mod) => {
    const project = mod.modResults;
    const name = options.extensionName;
    // node-xcode stores names quoted ("MediaSFUBroadcast"), so pbxTargetByName misses targets it added itself.
    const unquote = (value) => String(value || '').replace(/^"(.*)"$/, '$1');
    const targets = project.pbxNativeTargetSection();
    const exists = Object.keys(targets).some(
      (key) => !key.endsWith('_comment') && unquote(targets[key].name) === name,
    );
    if (exists) {
      return mod;
    }

    // node-xcode leaves these sections out of fresh projects; addTarget needs them for the embed dependency.
    const objects = project.hash.project.objects;
    objects.PBXTargetDependency = objects.PBXTargetDependency || {};
    objects.PBXContainerItemProxy = objects.PBXContainerItemProxy || {};

    const files = [...EXTENSION_SOURCES, 'Info.plist', `${name}.entitlements`];
    const group = project.addPbxGroup(files, name, name);
    const mainGroupId = project.getFirstProject().firstProject.mainGroup;
    project.addToPbxGroup(group.uuid, mainGroupId);

    const target = project.addTarget(name, 'app_extension', name, options.extensionBundleId);
    project.addBuildPhase(EXTENSION_SOURCES, 'PBXSourcesBuildPhase', 'Sources', target.uuid);
    project.addBuildPhase([], 'PBXResourcesBuildPhase', 'Resources', target.uuid);
    project.addBuildPhase(['ReplayKit.framework'], 'PBXFrameworksBuildPhase', 'Frameworks', target.uuid);

    // Signing follows the app target: same team, automatic signing.
    const configurations = project.pbxXCBuildConfigurationSection();
    let developmentTeam;
    for (const key of Object.keys(configurations)) {
      const settings = configurations[key].buildSettings;
      if (settings && settings.DEVELOPMENT_TEAM && settings.PRODUCT_BUNDLE_IDENTIFIER) {
        developmentTeam = settings.DEVELOPMENT_TEAM;
        break;
      }
    }
    for (const key of Object.keys(configurations)) {
      const settings = configurations[key].buildSettings;
      if (!settings || settings.PRODUCT_NAME !== `"${name}"`) continue;
      Object.assign(settings, {
        CODE_SIGN_ENTITLEMENTS: `${name}/${name}.entitlements`,
        CODE_SIGN_STYLE: 'Automatic',
        CURRENT_PROJECT_VERSION: '1',
        GENERATE_INFOPLIST_FILE: 'NO',
        INFOPLIST_FILE: `${name}/Info.plist`,
        IPHONEOS_DEPLOYMENT_TARGET: options.deploymentTarget,
        LD_RUNPATH_SEARCH_PATHS: '"$(inherited) @executable_path/Frameworks @executable_path/../../Frameworks"',
        MARKETING_VERSION: '1.0',
        PRODUCT_BUNDLE_IDENTIFIER: `"${options.extensionBundleId}"`,
        SKIP_INSTALL: 'YES',
        SWIFT_VERSION: '5.0',
        TARGETED_DEVICE_FAMILY: '"1,2"',
      });
      if (developmentTeam) settings.DEVELOPMENT_TEAM = developmentTeam;
    }
    return mod;
  });
}

function withEasExtension(config, options) {
  config.extra = config.extra || {};
  config.extra.eas = config.extra.eas || {};
  const eas = config.extra.eas;
  eas.build = eas.build || {};
  eas.build.experimental = eas.build.experimental || {};
  eas.build.experimental.ios = eas.build.experimental.ios || {};
  const list = eas.build.experimental.ios.appExtensions || [];
  if (!list.some((item) => item.targetName === options.extensionName)) {
    list.push({
      targetName: options.extensionName,
      bundleIdentifier: options.extensionBundleId,
      entitlements: { 'com.apple.security.application-groups': [options.appGroup] },
    });
  }
  eas.build.experimental.ios.appExtensions = list;
  return config;
}

function withMediaSFUScreenShare(config, props = {}) {
  const options = resolveOptions(config, props);
  config = withAndroidScreenShare(config, options);
  if (!options.bundleId) {
    // No iOS bundle id yet: Android still works; iOS screen sharing stays off until one is set.
    console.warn('[mediasfu-reactnative-expo] ios.bundleIdentifier is not set: skipping the iOS broadcast extension.');
    return config;
  }
  config = withIosInfo(config, options);
  config = withExtensionFiles(config, options);
  config = withExtensionTarget(config, options);
  config = withEasExtension(config, options);
  return config;
}

module.exports = createRunOncePlugin(withMediaSFUScreenShare, 'mediasfu-reactnative-expo-screenshare', '1.0.0');
module.exports.resolveOptions = resolveOptions;
