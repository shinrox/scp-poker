import '@virtualstate/navigation/polyfill';
import { PDS } from '@pure-ds/core';
import SCPProvider from './components/scp-provider/index.js';
import SCPConsent from './components/scp-consent/index.js';
import './components/scp-icon/index.js';

import { checkConsent } from './core/tracking/index.js';

if (!window.URLPattern) {
  await import('urlpattern-polyfill');
}

// In production, eagerly load all scp-* components and views into the bundle.
// PDS autoDefine checks customElements.get(tag) first and skips fetching if
// the element is already registered — so mapper never needs to resolve source paths.
if (!import.meta.env.DEV) {
  const componentModules = import.meta.glob('./components/scp-*/index.js', {
    eager: true,
  });
  const viewModules = import.meta.glob('./views/*/index.js', { eager: true });
  // Trigger side-effects (customElements.define calls inside each module).
  void componentModules;
  void viewModules;
}

await PDS.start({
  mode: 'live',
  managerURL: import.meta.env.DEV
    ? undefined
    : new URL('../assets/pds/core/pds-manager.js', import.meta.url).href,
  autoDefine: {
    baseURL: import.meta.env.DEV ? '' : new URL('../', import.meta.url).href,
    predefine: [
      'scp-icon',
      'pds-theme',
      'scp-dialog',
      'scp-sidebar',
      'scp-table',
      'scp-card',
    ],
    // eslint-disable-next-line consistent-return
    mapper(tag) {
      if (!import.meta.env.DEV) {
        // All scp-* and view-* are already in the bundle and registered above.
        // Return undefined so PDS does not attempt a network fetch.
        if (tag.startsWith('scp-') || tag.startsWith('view-')) return undefined;
      }

      if (tag.startsWith('scp-')) {
        return `src/components/${tag}/index.js`;
      }

      if (tag.startsWith('view-')) {
        const tagname = tag.split('-').slice(1).join('-');
        return `src/views/${tagname}/index.js`;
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
        primary: '#ffffff',
        secondary: '#E8F5E9',
        background: '#4a7b62',
        info: '#E8F5E9',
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
