const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
// Firebase v10 ships some .cjs files
config.resolver.sourceExts.push('cjs');
// Firebase v10 and Metro package exports do not agree; this keeps Firebase Auth registering correctly
config.resolver.unstable_enablePackageExports = false;

module.exports = config;