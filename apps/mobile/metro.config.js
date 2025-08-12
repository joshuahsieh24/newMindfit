const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Fix for file watching issue - only watch the mobile app directory
config.watchFolders = [__dirname];

module.exports = config; 