import Joker from './base.js';

import { getRandom } from '../utils/index.js';

export class RandomMultJoker extends Joker {
  name = 'Random Mult';

  maxBonusMultiplier = 25;

  icon = 'clown-makeup';

  powerUps = [
    {
      icon: 'x',
      label: '[+R]',
      value: 1,
      field: 'currentMultiplier',
    },
  ];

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
