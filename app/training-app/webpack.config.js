const { shareAll, withModuleFederationPlugin } = require('@angular-architects/module-federation/webpack');

module.exports = withModuleFederationPlugin({

  name: 'training-app',

  exposes: {
    './TrainingModule': './src/app/training/training.module.ts',
  },

  // Keep shared libraries singleton: true (AGENTS.md).
  shared: {
    ...shareAll({ singleton: true, strictVersion: true, requiredVersion: 'auto' }),
  },

});
