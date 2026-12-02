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

import { PDS_ROOT, PDS_COMPONENTS } from './core/utils/paths.js';

if (!window.URLPattern) {
  await import('urlpattern-polyfill');
}

// PDS_ROOT is null in dev (live mode needs no static config).
const _pdsBase = import.meta.env.DEV ? null : PDS_ROOT;

await PDS.start({
  mode: import.meta.env.DEV ? 'live' : 'static',
  public: _pdsBase ? { root: _pdsBase } : undefined,
  // Explicit staticPaths override pds-runtime-config.json which has wrong
  // hardcoded /assets/pds/ paths (missing the /scpoker/ base).
  staticPaths: _pdsBase
    ? {
        tokens: `${_pdsBase}styles/pds-tokens.css.js`,
        primitives: `${_pdsBase}styles/pds-primitives.css.js`,
        components: `${_pdsBase}styles/pds-components.css.js`,
        utilities: `${_pdsBase}styles/pds-utilities.css.js`,
        styles: `${_pdsBase}styles/pds-styles.css.js`,
      }
    : undefined,
  autoDefine: {
    baseURL: _pdsBase ? PDS_COMPONENTS : '',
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
      primary: '#000000',
      secondary: '#000000',
      background: '#fefefe',
      info: '#1a73e8',
      danger: '#B90504',
      darkMode: {
        primary: '#000000',
        secondary: '#ffffff',
        background: '#35654d',
        info: '#E8F5E9',
        danger: '#B90504'
      },
    },
  },
  scanExisting: import.meta.env.DEV,
});

const container = document.createElement('scp-provider');
container.setAttribute('id', 'scp-provider');
container.setAttribute('role', 'main');
document.body.prepend(container);

// Dismiss splash once the provider's first render completes.
const splash = document.getElementById('splash');
if (splash) {
  const cssExit = () => {
    splash.classList.add('exit');
    const cleanup = () => { splash.classList.add('hidden'); splash.remove(); };
    splash.addEventListener('transitionend', cleanup, { once: true });
    setTimeout(cleanup, 1200);
  };

  const dismiss = () => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;

    // In standalone PWA mode morph the splash icon into the title icon.
    if (isStandalone && document.startViewTransition) {
      const splashIcon = document.getElementById('splash-icon');
      // Find the scp-icon inside view-start's shadow root.
      const titleIcon = document
        .querySelector('scp-provider')
        ?.shadowRoot?.querySelector('view-start')
        ?.shadowRoot?.querySelector('.game-title scp-icon');

      if (splashIcon && titleIcon) {
        splashIcon.style.viewTransitionName = 'scp-logo';
        titleIcon.style.viewTransitionName = 'scp-logo';

        const t = document.startViewTransition(() => {
          splash.classList.add('hidden');
          splash.remove();
        });

        t.ready.catch(() => {
          // Viewport changed or duplicate name — fall back to CSS fade.
          splashIcon.style.viewTransitionName = '';
          titleIcon.style.viewTransitionName = '';
          if (!splash.isConnected) return;
          splash.classList.remove('hidden');
          cssExit();
        });

        t.finished
          .then(() => {
            titleIcon.style.viewTransitionName = '';
          })
          .catch(() => {
            titleIcon.style.viewTransitionName = '';
          });

        return;
      }
    }

    // Browser mode or no target found — plain CSS opacity fade.
    cssExit();
  };

  container.updateComplete.then(() => setTimeout(dismiss, 1000)).catch(dismiss);
}

// Detect SW updates and show the update toast.
if ('serviceWorker' in navigator) {
  let waitingWorker = null;

  const showUpdateToast = () => {
    const toast = document.getElementById('sw-update-toast');
    if (!toast || toast.classList.contains('visible')) return;
    toast.classList.add('visible');
    toast.querySelector('button').onclick = () => {
      if (waitingWorker) {
        waitingWorker.postMessage({ type: 'SKIP_WAITING' });
      } else {
        window.location.reload();
      }
    };
  };

  navigator.serviceWorker.ready.then(reg => {
    // Force SW update check on every page load so stale caches are detected promptly.
    reg.update().catch(() => {});;


    const trackWaiting = (sw) => {
      waitingWorker = sw;
      showUpdateToast();
    };

    if (reg.waiting) trackWaiting(reg.waiting);

    reg.addEventListener('updatefound', () => {
      const next = reg.installing;
      if (!next) return;
      next.addEventListener('statechange', () => {
        if (next.state === 'installed' && navigator.serviceWorker.controller) {
          trackWaiting(next);
        }
      });
    });
  });

  // New SW activated via skipWaiting — reload to get fresh assets.
  let refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!refreshing) { refreshing = true; window.location.reload(); }
  });
}
