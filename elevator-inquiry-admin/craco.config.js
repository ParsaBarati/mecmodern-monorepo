const CracoSwcPlugin = require('craco-swc');

module.exports = {
  plugins: [
    {
      plugin: CracoSwcPlugin,
      options: {
        swcLoaderOptions: {
          jsc: {
            externalHelpers: false,
            parser: {
              syntax: 'typescript',
              tsx: true,
              decorators: false,
              dynamicImport: true,
            },
            transform: {
              react: {
                runtime: 'automatic',
              },
            },
            target: 'es2020',
            keepClassNames: false,
            baseUrl: './',
            paths: {},
          },
          module: {
            type: 'es6',
            strict: false,
            strictMode: true,
            lazy: false,
            noInterop: false,
          },
          minify: false,
          sourceMaps: true,
        },
      },
    },
  ],
};
