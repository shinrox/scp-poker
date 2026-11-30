import '@virtualstate/navigation/polyfill';
import { PDS } from '@pure-ds/core';
// All scp-* components self-register via customElements.define at the bottom
// of each index.js, so they are registered synchronously when this module runs.
import './components/scp-provider/index.js';
import './components/scp-consent/index.js';
import './components/scp-icon/index.js';
import './components/scp-card/index.js';
import './components/scp-counter/index.js';
import './components/scp-deck-info/index.js';
import './components/scp-dialog/index.js';
import './components/scp-game-over/index.js';
import './components/scp-hands-info/index.js';
import './components/scp-help/index.js';
import './components/scp-info/index.js';
import './components/scp-jokers-list/index.js';
import './components/scp-next-round/index.js';
import './components/scp-power-up/index.js';
import './components/scp-settings/index.js';
import './components/scp-sidebar/index.js';
import './components/scp-table/index.js';
import './components/scp-vouchers-list/index.js';
import './views/game/index.js';
import './views/start/index.js';

import { checkConsent } from './core/tracking/index.js';

if (!window.URLPattern) {
  await import('urlpattern-polyfill');
}

await PDS.start({
  mode: 'live',
  managerURL: import.meta.env.DEV
    ? undefined
    : `${window.location.origin}${import.meta.env.BASE_URL}assets/pds/core/pds-manager.js`,
  autoDefine: {
    baseURL: import.meta.env.DEV
      ? ''
      : `${window.location.origin}${import.meta.env.BASE_URL}assets/pds/components/`,
    // All scp-* and view-* are imported above and registered before PDS.start.
    // Only predefine pds-theme (a PDS-native component loaded from pds-manager).
    predefine: ['pds-theme'],
    // eslint-disable-next-line consistent-return
    mapper(tag) {
      // In dev, PDS fetches source files directly — mapper provides the path.
      // In prod, all scp-*/view-* are already registered via top-level imports;
      // customElements.get(tag) returns truthy so this mapper is never reached.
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

const container = document.createElement('scp-provider');
container.setAttribute('id', 'scp-provider');
document.body.prepend(container);

checkConsent();
