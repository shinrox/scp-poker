import { PDS } from 'pure-ds';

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
    },
  },
  design: {
    typography: {
      baseFontSize: 16,
      fontFamilyHeadings: 'Roboto, Arial, sans-serif',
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

const sidebar = document.createElement('custom-sidebar');
const gameView = document.createElement('div');

gameView.setAttribute('id', 'game-area');

document.body.replaceChildren(sidebar, gameView);
