import { defineConfig } from 'vite';
import babel from 'vite-plugin-babel';
import commonjs from 'vite-plugin-commonjs';
import basicSsl from '@vitejs/plugin-basic-ssl';
import { VitePWA } from 'vite-plugin-pwa';
import { readFileSync, writeFileSync } from 'fs';
import { resolve } from 'path';

// Inline small CSS into <style> and defer registerSW to remove render-blocking.
function inlineCriticalCSS() {
  const buildVersion = Date.now().toString();

  return {
    name: 'inline-critical-css',
    enforce: 'post',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.bundle) return html;
        const cssChunk = Object.values(ctx.bundle).find(
          c => c.type === 'asset' && c.fileName.endsWith('.css'),
        );
        if (!cssChunk) return html;
        const css = cssChunk.source;
        return html.replace(
          /<link rel="stylesheet"[^>]*href="[^"]*\.css"[^>]*>/,
          `<style>${css}</style>`,
        );
      },
    },
    // closeBundle runs after vite-plugin-pwa has written all files including registerSW injection.
    closeBundle() {
      const indexPath = resolve('dist/index.html');
      const swRegPath = resolve('dist/registerSW.js');
      try {
        let html = readFileSync(indexPath, 'utf8');
        html = html.replace('registerSW.js">', 'registerSW.js" defer>');
        writeFileSync(indexPath, html);

        let swReg = readFileSync(swRegPath, 'utf8');
        // Add updateViaCache:'none' so the browser always fetches sw.js fresh,
        // preventing stale-cache errors during the 404→redirect race on /scp-poker/game.
        // A build-time query bust ensures the old SW fetches a fresh script.
        swReg = swReg.replace(
          "{ scope: '/scp-poker/' }",
          "{ scope: '/scp-poker/', updateViaCache: 'none' }",
        );
        swReg = swReg.replace(
          "register('/scp-poker/sw.js'",
          `register('/scp-poker/sw.js?v=${buildVersion}'`,
        );
        writeFileSync(swRegPath, swReg);
      } catch {
        // Registration may be absent in non-PWA builds.
      }
    },
  };
}

export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/scp-poker/' : '/',
  build: {
    target: 'es2022',
    commonjsOptions: { transformMixedEsModules: true },
    rollupOptions: {
      // Externalize @pure-ds/core so the browser resolves it via the importmap,
      // giving pds-theme and app.js the same PDS singleton at runtime.
      external: ['@pure-ds/core'],
      output: {
        globals: { '@pure-ds/core': 'PDS' },
      },
    },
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
    inlineCriticalCSS(),
    basicSsl(),
    babel({
      filter: /src\/(?!app\.js|core\/locale\.js).+\.js$/,
      babelConfig: {
        plugins: [['@babel/plugin-proposal-decorators', { legacy: true }]],
      },
    }),
    commonjs({
      filter(id) {
        if (id.includes('src/app.js')) return false;
        if (id.includes('src/core/locale.js')) return false;
        if (id.includes('@lit/localize')) return false;
        if (id.includes('pure-web')) return false;
        return true;
      },
    }),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'script',
      includeAssets: [
        'favicon/favicon.ico',
        'favicon/icon.png',
        'favicon/icon.svg',
        'favicon/apple-touch-icon-180x180.png',
        'favicon/pwa-192x192.png',
        'favicon/pwa-512x512.png',
        'favicon/maskable-icon-512x512.png',
        'icons/scp-icons.svg',
      ],
      manifest: {
        name: 'S.C.P. Poker',
        short_name: 'S.C.P.Poker',
        description:
          'Secure, Contain, Protect your poker game — a browser-based poker card game with an SCP Foundation thematic twist.',
        theme_color: '#171717',
        background_color: '#171717',
        display: 'standalone',
        orientation: 'portrait',
        scope: '/scp-poker/',
        start_url: '/scp-poker/',
        lang: 'en',
        icons: [
          {
            src: 'favicon/pwa-64x64.png',
            sizes: '64x64',
            type: 'image/png',
          },
          {
            src: 'favicon/pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'favicon/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: 'favicon/maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // Take control immediately on activation so updates apply without user interaction.
        skipWaiting: true,
        clientsClaim: true,
        // Don't add the default SPA NavigationRoute — we handle navigation with
        // NetworkFirst below so index.html is always fetched fresh from the network.
        navigateFallback: null,
        // Cache app shell and assets — exclude index.html so it's always fetched fresh.
        globPatterns: ['**/*.{js,css,svg,png,ico,woff,woff2}'],
        // Don't cache PDS assets, SW control files, or sitemap
        globIgnores: [
          '**/assets/pds/**',
          '**/sw.js',
          '**/workbox-*.js',
          '**/registerSW.js',
          '**/sitemap.xml',
        ],
        // Network first: always fetch fresh, fall back to cache when offline or slow.
        // Avoids stale PWA assets on GitHub Pages.
        navigationPreload: false,
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.mode === 'navigate',
            handler: 'NetworkFirst',
            options: {
              cacheName: 'navigation',
              networkTimeoutSeconds: 3,
            },
          },
          {
            urlPattern: /\/scp-poker\/assets\/pds\/.*/,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'pds-assets',
              networkTimeoutSeconds: 3,
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 30 * 24 * 60 * 60, // 30 days
              },
            },
          },
          {
            urlPattern: /\/scp-poker\/icons\/.*\.svg$/,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'icon-sprites',
              networkTimeoutSeconds: 3,
              expiration: { maxEntries: 10, maxAgeSeconds: 30 * 24 * 60 * 60 },
            },
          },
        ],
      },
    }),
  ],
}));
