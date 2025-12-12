/* eslint-disable import/no-extraneous-dependencies */
import '@virtualstate/navigation/polyfill';
import { PureSPA } from 'pure-web/spa';
import { html } from 'lit';
import { PDS } from 'pure-ds';
import { config } from './views/config.js';
import SCPHero from './components/scp-hero/index.js';
import SCPProvider from './components/scp-provider/index.js';

await PDS.start({
  preloadStyles: true,
  criticalLayers: ['tokens', 'primitives'],
  mode: 'live',
  autoDefine: {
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
      fontFamilyHeadings: '"Roboto Condensend", Roboto, Arial, sans-serif',
      fontFamilyBody: 'Roboto, Arial, sans-serif',
    },
    colors: {
      primary: '#171717',
      secondary: '#737373',
      accent: '#525252',
      background: '#ffffff',
      darkMode: {
        background: '#0a0a0a',
        secondary: '#a3a3a3',
        primary: '#737373',
      },
    },
  },
  scanExisting: true,
});

customElements.define('scp-hero', SCPHero);
customElements.define('scp-provider', SCPProvider);

customElements.define(
  'scp-container',
  class SCPContainer extends PureSPA {
    static get config() {
      return config;
    }

    render() {
      return html`
        <scp-provider>
          <scp-hero>${super.render()}</scp-hero>
        </scp-provider>
      `;
    }
  },
);

const container = document.createElement('scp-container');

document.body.replaceChildren(container);
