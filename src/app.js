import { PDS } from 'pure-ds';

await PDS.start({
  preloadStyles: true,
  criticalLayers: ['tokens', 'primitives'],
  mode: 'live',
  autoDefine: {
    // eslint-disable-next-line consistent-return
    mapper(tag) {
      if (tag.startsWith('custom-')) {
        return `/src/components/${tag}/${tag}.js`;
      }
    },
  },
  design: {
    colors: {
      primary: '#1f1d83',
      secondary: '#f087b1',
      accent: '#74a3d7',
      background: '#e7e6de',
      darkMode: {
        background: '#16171a',
        secondary: '#8b9199',
        primary: '#06b6d4',
      },
    },
  },
  scanExisting: true,
});
