const { shareAll, withModuleFederationPlugin } = require('@angular-architects/module-federation/webpack');

module.exports = withModuleFederationPlugin({

  name: 'employee-self-service-app',

  exposes: {
    './SelfServiceModule': './src/app/self-service/self-service.module.ts',
  },

  // Keep shared libraries singleton: true (AGENTS.md).
  shared: {
    ...shareAll({ singleton: true, strictVersion: true, requiredVersion: 'auto' }),
  },

});
