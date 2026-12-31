const {
  DEFAULT_SKIP_LIST,
  DEFAULT_SECONARIES_SKIP_LIST,
  shareAll,
  withModuleFederationPlugin,
} = require('@angular-architects/module-federation/webpack');

/**
 * Skip @angular/cdk and @angular/material from Module Federation sharing:
 * - `shareAll` eagerly registers 100+ unused Material/CDK entry points and test harnesses.
 * - Angular Material/CDK v20 public entry points import private sibling `fesm2022/*.mjs`
 *   chunks (e.g. `recycle-view-repeater-strategy.mjs`); splitting them across federated
 *   shared chunks either duplicates private InjectionTokens (NG0201 `_ViewRepeater`) or
 *   explodes Webpack's chunk graph into an OOM crash when private chunks are also shared.
 * - Bundling only the Material/CDK modules each app imports keeps builds fast, tree-shaken,
 *   and single-instance per app. All shared libraries remain `singleton: true` (AGENTS.md).
 */
const SKIP_SHARED = [
  ...DEFAULT_SKIP_LIST,
  ...DEFAULT_SECONARIES_SKIP_LIST,
  '@angular/cdk',
  '@angular/material',
];

module.exports = withModuleFederationPlugin({

  name: 'employee-self-service-app',

  exposes: {
    './SelfServiceModule': './src/app/self-service/self-service.module.ts',
  },

  // Keep shared libraries singleton: true (AGENTS.md).
  shared: {
    ...shareAll(
      { singleton: true, strictVersion: true, requiredVersion: 'auto' },
      SKIP_SHARED
    ),
  },

});
