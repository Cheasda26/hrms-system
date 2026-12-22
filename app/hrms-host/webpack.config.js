const { shareAll, withModuleFederationPlugin } = require('@angular-architects/module-federation/webpack');

module.exports = withModuleFederationPlugin({

  name: 'human_resources',

  exposes: {
    './AuthService': './src/app/core/auth/auth.service.ts',
  },

  // Keep shared libraries singleton: true (AGENTS.md).
  shared: {
    ...shareAll({ singleton: true, strictVersion: true, requiredVersion: 'auto' }),
  },

});
