import '@virtualstate/navigation/polyfill';
import { PDS } from '@pure-ds/core';
import SCPProvider from './components/scp-provider/index.js';
import SCPConsent from './components/scp-consent/index.js';

import { checkConsent, saveConsent } from './core/tracking/index.js';

if (!window.URLPattern) {
  await import('urlpattern-polyfill');
}

await PDS.start({
  preloadStyles: true,
  criticalLayers: ['tokens', 'primitives'],
  mode: 'live',
  autoDefine: {
    predefine: [
      'pds-icon',
      'scp-dialog',
      'scp-table',
      'scp-card',
      'scp-sidebar',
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

customElements.define('scp-provider', SCPProvider);
const container = document.createElement('scp-provider');
container.setAttribute('id', 'scp-provider');
document.body.prepend(container);

document.addEventListener(
  'consentshow',
  () => {
    customElements.define('scp-consent', SCPConsent);
    const consent = document.createElement('scp-consent');
    container.setAttribute('id', 'scp-consent');

    consent.addEventListener(
      'saveconsent',
      ev => {
        saveConsent(ev.detail.type);
        checkConsent();

        consent.remove();
      },
      { once: true },
    );

    document.body.append(consent);
  },
  { once: true },
);

checkConsent();
