import { PDS } from 'pure-ds';

await PDS.start({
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
});

const msg = 'hello world';

const p = document.createElement('p');
p.textContent = msg;

const main = document.querySelector('#game-area');

main.appendChild(p);
