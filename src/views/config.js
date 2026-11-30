import { ViewStart } from './start/index.js';
import { ViewGame } from './game/index.js';

// import.meta.env.BASE_URL is '/' in dev and '/scpoker/' in production build.
const base = import.meta.env.BASE_URL.replace(/\/$/, ''); // strip trailing slash

export const config = {
  routes: {
    [`${base}/`]: {
      name: 'Start',
      run: ViewStart,
      tagName: 'view-start',
    },
    [`${base}/game`]: {
      name: 'Game',
      run: ViewGame,
      tagName: 'view-game',
    },
  },
};
