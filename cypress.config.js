const { execFileSync } = require('child_process');
const { defineConfig } = require('cypress');
const webpackConfig = require('./config/cypress.webpack.config.js');
const codeCoverageTask = require('@cypress/code-coverage/task');

function latestDownload(extension) {
  const stdout = execFileSync(
    'sh',
    ['-c', `ls cypress/downloads | grep .${extension} | sort -n | tail -1`],
    { encoding: 'utf8' },
  ).replace(/\r?\n$/, '');

  return { stdout };
}

module.exports = defineConfig({
  viewportWidth: 1000,
  viewportHeight: 660,
  video: false,
  component: {
    devServer: {
      framework: 'react',
      bundler: 'webpack',
      webpackConfig,
    },
    specPattern: 'src/**/*.cy.{js,ts,jsx,tsx}',
    setupNodeEvents(on, config) {
      codeCoverageTask(on, config);
      on('task', { latestDownload });
      return config;
    },
  },
});
