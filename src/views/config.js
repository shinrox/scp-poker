import { ViewStart } from './start/index.js';
import { ViewGame } from './game/index.js';
import { BASE_URL } from '../core/utils/paths.js';


// BASE_URL is '/' in dev and '/scp-poker/' in prod (from src/core/utils/paths.js).
const base = BASE_URL.replace(/\/$/, ''); // strip trailing slash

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
