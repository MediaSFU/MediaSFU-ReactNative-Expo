# Screen sharing and virtual backgrounds (Expo)

`mediasfu-reactnative-expo` can share the phone's screen and put a blur or a picture behind the person on camera.
Both run natively through react-native-webrtc (124.x), so the local preview, what others see and recordings match.

| | Android | iOS |
|---|---|---|
| Screen share | MediaProjection, via react-native-webrtc's `mediaProjection` foreground service | ReplayKit Broadcast Upload Extension (whole screen, also outside the app) |
| Screen audio | Not captured | Not captured |
| Blur / picture background | ML Kit selfie segmentation | Vision person segmentation (iOS 15+) |

> **Expo Go cannot do either.** Expo Go only runs the native code built into it, and the SDK's native module and the
> iOS broadcast extension are not in it. Use a development build (`npx expo prebuild` + `npx expo run:android|ios`,
> or `eas build --profile development`). In Expo Go the SDK reports both features as unavailable: Share Screen shows
> "Screen sharing is not set up in this app build." and the Virtual Background button stays hidden.

## Setup: the config plugin

Add the package's plugin to `app.json` / `app.config.js`:

```json
{
  "expo": {
    "ios": { "bundleIdentifier": "com.example.app" },
    "android": { "package": "com.example.app" },
    "plugins": ["mediasfu-reactnative-expo"]
  }
}
```

With options (all optional):

```json
["mediasfu-reactnative-expo", {
  "cameraPermission": "Allow $(PRODUCT_NAME) to use the camera",
  "microphonePermission": "Allow $(PRODUCT_NAME) to use the microphone",
  "appGroup": "group.com.example.app.mediasfu",
  "extensionName": "MediaSFUBroadcast",
  "extensionBundleIdentifier": "com.example.app.MediaSFUBroadcast",
  "deploymentTarget": "14.0",
  "virtualBackground": true,
  "screenShare": true
}]
```

| Option | Default | |
|---|---|---|
| `appGroup` | `group.<bundleIdentifier>.mediasfu` | Shared by the app and the extension. |
| `extensionName` | `MediaSFUBroadcast` | Xcode target and folder name. |
| `extensionBundleIdentifier` | `<bundleIdentifier>.<extensionName>` | |
| `deploymentTarget` | `14.0` | The extension's minimum iOS. |
| `virtualBackground` | `true` | `false` leaves the ML Kit model (about 4.5 MB) out of Android builds. |
| `screenShare` | `true` | `false` skips the extension and the Android permissions. |

Then:

```bash
npx expo prebuild --clean
npx expo run:ios      # or run:android, or eas build
```

What the plugin does:

- **Android:** adds `FOREGROUND_SERVICE` and `FOREGROUND_SERVICE_MEDIA_PROJECTION` (Android 14 needs them before the
  media-projection service may start). The SDK switches react-native-webrtc's service on at runtime, so it starts
  after the user accepts the system prompt and before capture begins.
- **iOS:** creates the Broadcast Upload Extension target from the SDK's `native/ios/BroadcastExtension` sources,
  embeds it, adds the app group to the app's and the extension's entitlements, and sets `RTCAppGroupIdentifier` and
  `RTCScreenSharingExtension` in Info.plist. It also lists the extension under
  `extra.eas.build.experimental.ios.appExtensions`, so EAS Build makes credentials for it.

The old `./plugins/withMediaSFUWebRTC` plugin still works on its own (camera and microphone only).

### Signing and stores

- iOS: register the app group in your Apple Developer account (EAS does it with managed credentials). Both the app
  and the extension need provisioning profiles with that group.
- Google Play: apps that target Android 14+ and declare `FOREGROUND_SERVICE_MEDIA_PROJECTION` fill in the
  foreground-service declaration in Play Console (App content → Foreground service permissions).

## Using it

- **Share Screen** in any prebuilt room. Android shows the system "Start recording or casting?" prompt; iOS shows the
  broadcast sheet with your extension preselected and starts after its 3-second countdown. Dismissing either cancels
  quietly. Stopping from the notification (Android), Control Center or the red status pill (iOS) ends the share in the
  room.
- **Settings → Virtual Background**: a live preview plus None, Light blur, Blur and six pictures. The choice applies
  at once and follows the camera when it is switched or restarted.

From code:

```ts
import {
  applyNativeVirtualBackground,
  clearNativeVirtualBackground,
  getNativeMediaCapabilities,
  isNativeVirtualBackgroundSupported,
} from 'mediasfu-reactnative-expo';

const caps = await getNativeMediaCapabilities(); // { screenCapture, screenCaptureIssue, virtualBackground, ... }

if (await isNativeVirtualBackgroundSupported()) {
  await applyNativeVirtualBackground({ stream: localStreamVideo, options: { mode: 'blur', blurRadius: 12 } });
  await applyNativeVirtualBackground({
    stream: localStreamVideo,
    options: { mode: 'image', imageUri: 'https://example.com/office.jpg' },
  });
  await clearNativeVirtualBackground({ stream: localStreamVideo });
}
```

`imageUri` takes `https://`, `file://` (for example from expo-image-picker), a `data:image/...;base64,` URI, or
`Image.resolveAssetSource(require('./bg.jpg')).uri`. Pass `images` to `BackgroundModal` / `ModernBackgroundModal`
through `uiOverrides` to offer your own pictures.

Custom UIs built on the headless hook render `<NativeScreenCaptureHost />` once (it holds the hidden iOS broadcast
picker). The prebuilt `Mediasfu*` rooms already include it.

`uiOverrides.screenCapture` still replaces the built-in capture, for example to add system audio with your own native
code.

### What the sharer sees

While the phone shares its screen, the sharer's main stage shows a "You're sharing your screen" panel rather than a
live preview of their own screen (which repeats itself like a tunnel and hides the room). The panel says what is
shared, shows how long the share has run and has a **Stop sharing** button. The rest of the room stays in the strip
beside or below it. Annotating a share keeps the live preview.

```ts
import { setScreenShareSelfPreview } from 'mediasfu-reactnative-expo';

setScreenShareSelfPreview(true); // show the sharer their own screen instead of the panel
```

`ScreenShareSelfPanel` is exported for custom layouts (`isDarkMode`, `startedAt`, `onStop`, `sharingLabel`, `detail`);
`getScreenShareStartedAt()` gives the start time of the current share.

## Troubleshooting

`getNativeMediaCapabilities()` explains what is missing:

| `screenCaptureIssue` | Fix |
|---|---|
| The mediasfu native module is not in this build… | You are in Expo Go, or the app was not rebuilt after installing the SDK. |
| Info.plist needs RTCAppGroupIdentifier and RTCScreenSharingExtension. | The plugin is not in `plugins`, or prebuild was not re-run. |
| The app is not signed with the app group … | Add the group to your Apple Developer account and refresh the profiles. |
| The broadcast extension … is not embedded in the app. | Re-run `npx expo prebuild --clean`. |
| The app manifest is missing FOREGROUND_SERVICE / … | A manifest rule removed the permission. |
