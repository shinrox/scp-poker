import { defineConfig } from 'vite';
import babel from 'vite-plugin-babel';

export default defineConfig({
  resolve: {
    alias: {
      '#pds/lit': ['lit'],
    },
  },
  plugins: [
    babel({
      babelConfig: {
        plugins: [
          ['@babel/plugin-proposal-decorators', { legacy: true }],
          ['@babel/plugin-proposal-class-properties', { loose: true }],
        ],
      },
    }),
    // Other plugins if you have them
  ],
});
