import { msg, str } from '@lit/localize';
import Joker from './base.js';

export class ChipsJoker extends Joker {
  id = 'chips';

  bonusChips = 30;

  icon = 'old-freak';

  get name() {
    return msg('Chips');
  }

  powerUps = [
    {
      type: 'chips',
      value: '+30',
    },
  ];

  get description() {
    return `
      <p>
        <scp-power-up show-icon type="chips" value="+${this.bonusChips}"></scp-power-up> ${msg(str`for each remaining discard`)}
      </p>
    `;
  }

  onEvaluated(data) {
    const bonus =
      this.bonusChips * (data.game.maxDiscards - data.player.discards);
    this._scoring = bonus > 0;

    if (this._scoring) {
      this.scores = [
        {
          type: 'chips',
          value: `+${bonus}`,
        },
      ];
    }

    return {
      action: 'update',
      base: 'table',
      data: {
        currentChips: data.table.currentChips + bonus,
      },
    };
  }
}
