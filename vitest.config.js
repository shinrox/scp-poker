import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.js', 'test/unit/**/*.test.js'],
    setupFiles: ['test/unit/setup.js'],
    coverage: {
      provider: 'v8',
      include: ['src/core/**/*.js'],
      exclude: [
        'src/core/context.js',
        'src/core/tracking/**',
        'src/core/locale.js',
      ],
    },
  },
});
