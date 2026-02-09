const path = require('path');
const os = require('os');

module.exports = {
  webpack: {
    configure: (webpackConfig, { paths }) => {
      // Use system temp directory for cache to avoid exclamation mark issue
      const customCacheDir = path.join(os.tmpdir(), 'access-governance-webpack-cache');
      
      // Override cache directory
      if (webpackConfig.cache) {
        if (typeof webpackConfig.cache === 'object') {
          webpackConfig.cache.cacheDirectory = customCacheDir;
        } else {
          webpackConfig.cache = {
            type: 'filesystem',
            cacheDirectory: customCacheDir,
          };
        }
      } else {
        webpackConfig.cache = {
          type: 'filesystem',
          cacheDirectory: customCacheDir,
        };
      }

      return webpackConfig;
    },
  },
  // Override paths to avoid exclamation mark issues
  paths: {
    ...require('react-scripts/config/paths'),
    appBuild: path.resolve(__dirname, 'build'),
  },
};
