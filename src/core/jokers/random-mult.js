import Joker from './base.js';

import { getRandom } from '../utils/index.js';

export class RandomMultJoker extends Joker {
  name = 'Random Mult';

  maxBonusMultiplier = 25;

  icon = 'clown-makeup';

  powerUps = [
    {
      type: 'mult',
      value: '[+?]',
    },
  ];

  get description() {
    return `
      <p>
        <scp-power-up type="mult" value="+RANDOM"></scp-power-up> (0 to ${this.maxBonusMultiplier})
      </p>
    `;
  }

  onEvaluated(data) {
    const bonus = getRandom({ max: this.maxBonusMultiplier });
    this._scoring = bonus > 0;

    if (this._scoring) {
      this.scores = [
        {
          type: 'mult',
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
