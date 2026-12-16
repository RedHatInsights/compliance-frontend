const { resolve } = require('path');

// PF5 and PF6 ship different font files under the same names. FEC emits
// fonts/[name][ext], so the second pack overwrites the first.
class IopDistinctFontFilenamesPlugin {
  apply(compiler) {
    compiler.options.module.rules.forEach((rule) => {
      if (
        rule.type === 'asset/resource' &&
        rule.generator?.filename === 'fonts/[name][ext]'
      ) {
        rule.generator.filename = 'fonts/[name].[contenthash][ext]';
      }
    });
  }
}

class IopNativeHtmlPlugin {
  apply(compiler) {
    compiler.options.output.htmlFilename = 'index.html';

    compiler.hooks.thisCompilation.tap('IopNativeHtmlPlugin', (compilation) => {
      const { HtmlModulesPlugin } = compiler.webpack.html;
      HtmlModulesPlugin.getCompilationHooks(compilation).injectTags.tap(
        'IopNativeHtmlPlugin',
        (tags, { outputName }) => {
          if (outputName !== 'index.html') {
            return tags;
          }

          const cssFiles = new Set();
          for (const entrypoint of compilation.entrypoints.values()) {
            const files = entrypoint.getFiles();
            const fromIopEntry = files.some((file) =>
              /(^|\/)entry(\.[^/]+)?\.js$/.test(file),
            );
            if (!fromIopEntry) {
              continue;
            }
            files.forEach((file) => {
              if (file.endsWith('.css')) {
                cssFiles.add(file);
              }
            });
          }

          cssFiles.forEach((file) => {
            tags.push({
              tag: 'link',
              attrs: { rel: 'stylesheet', href: file },
              injectTo: 'head',
            });
          });

          return tags;
        },
      );
    });
  }
}

const base = require('./fec.base');
const rootDir = resolve(__dirname, '..');

const iopAliases = {
  '@redhat-cloud-services/frontend-components/InsightsLink': resolve(
    rootDir,
    './src/iop/ComplianceLink.js',
  ),
  '@redhat-cloud-services/frontend-components-utilities/useInsightsNavigate':
    resolve(rootDir, './src/iop/useComplianceNavigate.js'),
  '@redhat-cloud-services/frontend-components/Inventory$': resolve(
    rootDir,
    './src/iop/Inventory.js',
  ),
  react: resolve(rootDir, 'node_modules/react'),
  'react-dom': resolve(rootDir, 'node_modules/react-dom'),
  'react/jsx-runtime': resolve(rootDir, 'node_modules/react/jsx-runtime'),
};

module.exports = {
  ...base,
  appUrl: '/',
  definePlugin: {
    'process.env.IOP': JSON.stringify('true'),
    'process.env.IOP_API_MOCKED': JSON.stringify(
      process.env.IOP_API_MOCKED === 'true' ? 'true' : 'false',
    ),
  },
  deployment: 'assets/apps',
  standalone: true,
  appEntry: resolve(rootDir, './src/iop/index.html'),
  plugins: [new IopDistinctFontFilenamesPlugin(), new IopNativeHtmlPlugin()],
  moduleFederation: {
    bundleChromeShared: true,
  },
  resolve: {
    alias: {
      ...base.resolve.alias,
      ...iopAliases,
    },
  },
};
