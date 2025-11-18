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
              syntax: 'ecmascript',
              jsx: true,
              dynamicImport: true,
            },
            transform: {
              react: {
                runtime: 'automatic',
              },
            },
            target: 'es2020',
          },
          module: {
            type: 'es6',
          },
          sourceMaps: true,
        },
      },
    },
  ],
};
