import { msg } from '@lit/localize';
import Joker from './base.js';

export class MultJoker extends Joker {
  id = 'mult';

  _price = 2;

  bonusMultiplier = 4;

  icon = 'up-out';

  get name() {
    return msg('Mult');
  }

  powerUps = [
    {
      type: 'mult',
      value: '[+4]',
    },
  ];

  get description() {
    return `
      <p>
        <scp-power-up type="mult" value="+${this.bonusMultiplier}"></scp-power-up> ${msg('mult')}
      </p>
    `;
  }

  onEvaluated(data) {
    this._scoring = true;

    this.scores = [
      {
        type: 'mult',
        value: `+${this.bonusMultiplier}`,
      },
    ];

    return {
      action: 'update',
      base: 'table',
      data: {
        currentMult: data.table.currentMult + this.bonusMultiplier,
      },
    };
  }
}
