import { ViewStart } from './start/index.js';
import { ViewGame } from './game/index.js';

export const config = {
  routes: {
    '': {
      name: 'Start',
      run: ViewStart,
    },
    '/game': {
      name: 'Game',
      run: ViewGame,
    },
  },
};
