import { msg, str } from '@lit/localize';
import Joker from './base.js';
import { ICONS_SPRITE } from '../utils/paths.js';


export class CashJoker extends Joker {
  id = 'trash-bank';
  bonusMultiplier = 2;

  cashRatio = 5;

  quality = 1;

  icon = 'piggy-bank';

  get name() {
    return msg('Trash Bank');
  }

  powerUps = [
    {
      type: 'mult',
      value: '[+2]',
    },
  ];

  get description() {
    return `
      <p>
        <scp-power-up type="mult" value="+${this.bonusMultiplier}"></scp-power-up> ${msg(str`for every`)}
        <scp-icon
          size="sm"
          icon="coins"
          sprite="${ICONS_SPRITE}">
        </scp-icon>
        ${this.cashRatio} ${msg('you have')}
      </p>
    `;
  }

  onEvaluated(data) {
    const cashMult = Math.floor(data.player.chips / this.cashRatio);
    const bonus = this.bonusMultiplier * cashMult;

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
