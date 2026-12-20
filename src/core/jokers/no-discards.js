import { msg } from '@lit/localize';
import Joker from './base.js';

export class NoDiscardsJoker extends Joker {
  id = 'no-discards';

  bonusMultiplier = 10;

  icon = 'trash-simple';

  get name() {
    return msg('No discards left');
  }

  powerUps = [
    {
      type: 'mult',
      value: '[+10]',
    },
  ];

  get description() {
    return `
      <p>
        <scp-power-up type="mult" value="+${this.bonusMultiplier}"></scp-power-up> ${msg('mult')} ${msg('when')} <u>0</u> ${msg('discards remaining')}
      </p>
    `;
  }

  onEvaluated(data) {
    let bonus = 0;
    if (data.player.discardsLeft === 0) {
      bonus = this.bonusMultiplier;
    }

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
