import { ViewStart } from './start/index.js';
import { ViewGame } from './game/index.js';

export const config = {
  routes: {
    '': {
      name: 'Start',
      run: ViewStart,
      tagName: 'view-start',
    },
    '/game': {
      name: 'Game',
      run: ViewGame,
      tagName: 'view-game',
    },
  },
};
