import { defineConfig } from 'vite';
import babel from 'vite-plugin-babel';
import commonjs from 'vite-plugin-commonjs';
import basicSsl from '@vitejs/plugin-basic-ssl';

export default defineConfig({
  build: {
    license: { fileName: 'license.txt' },
    commonjsOptions: { transformMixedEsModules: true },
  },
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
      filter: /src\/(?!app\.js|core\/locale\.js).+\.js$/,
      babelConfig: {
        plugins: [
          ['@babel/plugin-proposal-decorators', { legacy: true }],
          ['@babel/plugin-proposal-class-properties', { loose: true }],
        ],
      },
    }),
    commonjs({
      filter(id) {
        if (id.includes('src/app.js')) return false;
        if (id.includes('src/core/locale.js')) return false;
        if (id.includes('@lit/localize')) return false;
        return true;
      },
    }),
    // Other plugins if you have them
  ],
});
