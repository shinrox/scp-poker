import Joker from './base.js';

import { getRandom } from '../utils/index.js';

export class RandomMultJoker extends Joker {
  name = 'Random Mult';

  maxBonusMultiplier = 25;

  get description() {
    return `
      <mult>+RANDOM</mult> Mult (0 to ${this.maxBonusMultiplier})
    `;
  }

  onIndependent(data) {
    return {
      ...data,
      currentMultiplier:
        data.currentMultiplier + getRandom({ max: this.maxBonusMultiplier }),
    };
  }
}
