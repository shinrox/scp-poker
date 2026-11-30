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
    // scp-* and view-* are bundled via import.meta.glob above and already
    // registered before PDS.start runs. Only predefine PDS-native tags here.
    predefine: ['pds-theme'],
    // eslint-disable-next-line consistent-return
    mapper(tag) {
      if (tag.startsWith('scp-')) {
        if (import.meta.env.DEV) return `src/components/${tag}/index.js`;
        // Already registered via eager glob — returning null stops PDS from
        // constructing a URL and attempting a fetch.
        return null;
      }

      if (tag.startsWith('view-')) {
        if (import.meta.env.DEV) {
          const tagname = tag.split('-').slice(1).join('-');
          return `src/views/${tagname}/index.js`;
        }
        return null;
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
