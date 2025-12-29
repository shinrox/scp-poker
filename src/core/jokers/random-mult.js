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
      field: 'currentMult',
    },
  ];

  get description() {
    return `
      <mult>+RANDOM</mult> Mult (0 to ${this.maxBonusMultiplier})
    `;
  }

  onEvaluated(data) {
    const bonus = getRandom({ max: this.maxBonusMultiplier });
    this._scoring = bonus > 0;

    if (this._scoring) {
      this.scores = [
        {
          icon: 'x',
          value: `+${bonus}`,
        },
      ];
    }

    return {
      action: 'update',
      base: 'table',
      data: {
        currentMult: data.table.currentMult + bonus,
      },
    };
  }
}
