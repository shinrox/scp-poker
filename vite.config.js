import { defineConfig } from 'vite';
import babel from 'vite-plugin-babel';
import commonjs from 'vite-plugin-commonjs';
import basicSsl from '@vitejs/plugin-basic-ssl';

export default defineConfig({
  build: { license: { fileName: 'license.txt' } },
  server: {
    https: true,
  },
  resolve: {
    alias: {
      '#pds/lit': ['lit'],
    },
  },
  plugins: [
    basicSsl(),
    babel({
      babelConfig: {
        plugins: [
          ['@babel/plugin-proposal-decorators', { legacy: true }],
          ['@babel/plugin-proposal-class-properties', { loose: true }],
        ],
      },
    }),
    commonjs(),
    // Other plugins if you have them
  ],
  build: {
    commonjsOptions: { transformMixedEsModules: true },
  },
});
