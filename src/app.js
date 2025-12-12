/* eslint-disable import/no-extraneous-dependencies */
import '@virtualstate/navigation/polyfill';
import { PureSPA } from 'pure-web/spa';
import { PDS } from 'pure-ds';
import { config } from './views/config.js';
import GameProvider from './components/core-provider/index.js';
import HeroComponent from './components/hero/index.js';

await PDS.start({
  preloadStyles: true,
  criticalLayers: ['tokens', 'primitives'],
  mode: 'live',
  autoDefine: {
    // eslint-disable-next-line consistent-return
    mapper(tag) {
      if (tag.startsWith('custom-')) {
        return `/src/components/${tag}/index.js`;
      }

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

customElements.define(
  'game-container',
  class GameContainer extends PureSPA {
    static get config() {
      return config;
    }
  },
);

customElements.define('game-provider', GameProvider);
customElements.define('hero-component', HeroComponent);

const container = document.createElement('game-container');
const hero = document.createElement('hero-component');

hero.append(container);

document.body.replaceChildren(hero);
