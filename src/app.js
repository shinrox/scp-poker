import '@virtualstate/navigation/polyfill';
import { configureLocalization } from '@lit/localize';
import { PDS } from '@pure-ds/core';
import SCPProvider from './components/scp-provider/index.js';
import SCPConsent from './components/scp-consent/index.js';

import { checkConsent } from './core/tracking/index.js';
import { sourceLocale, targetLocales } from './generated/locale-codes.js';

if (!window.URLPattern) {
  await import('urlpattern-polyfill');
}

export const { getLocale, setLocale } = configureLocalization({
  sourceLocale,
  targetLocales,
  loadLocale: locale => import(/* @vite-ignore */ `./generated/locales/${locale}.js`),
});

await PDS.start({
  preloadStyles: true,
  criticalLayers: ['tokens', 'primitives'],
  mode: 'live',
  autoDefine: {
    predefine: [
      'pds-icon',
      'scp-dialog',
      'scp-sidebar',
      'scp-table',
      'scp-card',
    ],
    // eslint-disable-next-line consistent-return
    mapper(tag) {
      if (tag.startsWith('scp-')) {
        return `/src/components/${tag}/index.js`;
      }

      if (tag.startsWith('view-')) {
        const tagname = tag.split('-').slice(1).join('-');
        return `/src/views/${tagname}/index.js`;
      }
    },
  },
  design: {
    typography: {
      baseFontSize: 16,
      fontFamilyHeadings: '"Roboto Condensed", Roboto, Arial, sans-serif',
      fontFamilyBody: 'Roboto, Arial, sans-serif',
    },
    colors: {
      primary: '#171717',
      secondary: '#737373',
      accent: '#525252',
      background: '#fafafa',
      info: '#1a73e8',
      darkMode: {
        primary: '#c0c0c0',
        secondary: '#a3a3a3',
        background: '#3B3B3B',
        info: '#1a73e8',
      },
    },
  },
  scanExisting: true,
});

customElements.define('scp-consent', SCPConsent);
customElements.define('scp-provider', SCPProvider);

const container = document.createElement('scp-provider');
container.setAttribute('id', 'scp-provider');
document.body.prepend(container);

checkConsent();
