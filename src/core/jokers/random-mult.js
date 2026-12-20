import { msg } from '@lit/localize';
import Joker from './base.js';
import { getRandom } from '../utils/index.js';

export class RandomMultJoker extends Joker {
  id = 'random-mult';

  maxBonusMultiplier = 25;

  icon = 'clown-makeup';

  get name() {
    return msg('Random Mult');
  }

  powerUps = [
    {
      type: 'mult',
      value: '[+?]',
    },
  ];

  get description() {
    return `
      <p>
        <scp-power-up type="mult" value="+RANDOM"></scp-power-up> (0 ${msg('to')} ${this.maxBonusMultiplier})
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
