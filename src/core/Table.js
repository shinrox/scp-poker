import Croupier from './Croupier.js';
import Hand from './Hand.js';

export const createTable = () => ({
  croupier: new Croupier(),
  player: {
    hand: new Hand(),
  },
  match: {
    rounds: [],
  },
});
