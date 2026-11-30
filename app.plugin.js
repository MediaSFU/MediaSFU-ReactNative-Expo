// `"plugins": ["mediasfu-reactnative-expo"]` (or with options: ["mediasfu-reactnative-expo", { ... }]).
// Camera/microphone permissions, plus native screen sharing and virtual-background settings.
const { createRunOncePlugin } = require('expo/config-plugins');
const withMediaSFUWebRTC = require('./plugins/withMediaSFUWebRTC');
const withMediaSFUScreenShare = require('./plugins/withMediaSFUScreenShare');

function withMediaSFU(config, props = {}) {
  config = withMediaSFUWebRTC(config, props);
  if (props.screenShare !== false) {
    config = withMediaSFUScreenShare(config, props);
  }
  return config;
}

module.exports = createRunOncePlugin(withMediaSFU, 'mediasfu-reactnative-expo', '1.0.0');
