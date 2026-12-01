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
  mode: import.meta.env.DEV ? 'live' : 'static',
  // Static mode (prod): point to the pre-built PDS asset root so PDS resolves
  // styles/pds-*.css.js and components/ from the bundle — no runtime generation,
  // no FOUC.
  public: import.meta.env.DEV
    ? undefined
    : { root: `${window.location.origin}${import.meta.env.BASE_URL}assets/pds/` },
  autoDefine: {
    baseURL: import.meta.env.DEV
      ? ''
      : `${window.location.origin}${import.meta.env.BASE_URL}assets/pds/components/`,
    predefine: ['pds-theme'],
    // eslint-disable-next-line consistent-return
    mapper(tag) {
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
        primary: '#67997c',
        secondary: '#11a6a8',
        background: '#35664b',
        info: '#E8F5E9',
      },
    },
  },
  scanExisting: import.meta.env.DEV,
});

const container = document.createElement('scp-provider');
container.setAttribute('id', 'scp-provider');
document.body.prepend(container);

checkConsent();
