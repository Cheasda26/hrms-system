const {
  DEFAULT_SKIP_LIST,
  DEFAULT_SECONARIES_SKIP_LIST,
  shareAll,
  withModuleFederationPlugin,
} = require('@angular-architects/module-federation/webpack');

/**
 * Skip @angular/cdk and @angular/material from Module Federation sharing so unused
 * Material/CDK entry points are tree-shaken rather than eagerly compiled as shared chunks.
 * All shared libraries remain `singleton: true` (AGENTS.md).
 */
const SKIP_SHARED = [
  ...DEFAULT_SKIP_LIST,
  ...DEFAULT_SECONARIES_SKIP_LIST,
  '@angular/cdk',
  '@angular/material',
];

module.exports = withModuleFederationPlugin({

  name: 'training-app',

  exposes: {
    './TrainingModule': './src/app/training/training.module.ts',
  },

  // Keep shared libraries singleton: true (AGENTS.md).
  shared: {
    ...shareAll(
      { singleton: true, strictVersion: true, requiredVersion: 'auto' },
      SKIP_SHARED
    ),
  },

});
