const fs = require('fs');
const path = require('path');
const { shareAll, withModuleFederationPlugin } = require('@angular-architects/module-federation/webpack');

/**
 * Angular CDK / Material v20 ship as FESM bundles whose public entry points import
 * private sibling chunks (e.g. `./recycle-view-repeater-strategy.mjs`). `shareAll` only
 * shares the public entry points, so host and remotes would each instantiate their own
 * copy of those private chunks and their InjectionTokens (NG0201 `_ViewRepeater`, NG0912).
 * Sharing every `fesm2022/*.mjs` file under a stable key keeps a single copy across the
 * federation. All entries stay `singleton: true` (AGENTS.md).
 */
function shareFesmChunks(pkg) {
  const pkgDir = path.resolve(__dirname, 'node_modules', pkg);
  const pkgJson = JSON.parse(fs.readFileSync(path.join(pkgDir, 'package.json'), 'utf-8'));
  const publicKeyByFile = {};
  for (const [key, value] of Object.entries(pkgJson.exports || {})) {
    const target = typeof value === 'string' ? value : value && value.default;
    if (typeof target === 'string' && target.endsWith('.mjs')) {
      publicKeyByFile[path.resolve(pkgDir, target)] = path.posix.join(pkg, key);
    }
  }
  const fesmDir = path.join(pkgDir, 'fesm2022');
  const shared = {};
  for (const file of fs.readdirSync(fesmDir)) {
    if (!file.endsWith('.mjs')) {
      continue;
    }
    const absolute = path.join(fesmDir, file);
    shared[absolute] = {
      singleton: true,
      strictVersion: true,
      requiredVersion: `^${pkgJson.version}`,
      version: pkgJson.version,
      shareKey: publicKeyByFile[absolute] || `${pkg}/fesm2022/${file.replace(/\.mjs$/, '')}`,
    };
  }
  return shared;
}

module.exports = withModuleFederationPlugin({

  name: 'employee-self-service-app',

  exposes: {
    './SelfServiceModule': './src/app/self-service/self-service.module.ts',
  },

  // Keep shared libraries singleton: true (AGENTS.md).
  shared: {
    ...shareAll({ singleton: true, strictVersion: true, requiredVersion: 'auto' }),
    ...shareFesmChunks('@angular/cdk'),
    ...shareFesmChunks('@angular/material'),
  },

});
