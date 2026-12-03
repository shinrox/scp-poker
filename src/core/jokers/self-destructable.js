import { msg } from '@lit/localize';
import Joker from './base.js';

export class SelfDestructableJoker extends Joker {
  id = 'tic-tac';
  _price = 4;

  growth = 25;

  icon = 'gas-mask';

  get name() {
    return msg('Tic Tac');
  }

  get powerUps() {
    return [
      {
        type: 'mult',
        value: `[+${this.growth}]`,
      },
    ];
  }

  get description() {
    return `
      <p>
        <scp-power-up type="mult" value="+${this.growth}"></scp-power-up>
      </p>
      <p>
        <scp-power-up type="mult" value="-5"></scp-power-up> ${msg('per round, gains its sell price after last use')}
      </p>
    `;
  }

  onSell() {
    super.onSell();
    this.growth = 25;
  }

  onRoundEnd() {
    this.growth -= 5;

    if (this.growth <= 0) {
      this.growth = 0;

      return {
        action: 'handleSell',
        detail: {
          type: 'jokers',
          uuid: this.uuid,
        },
      };
    }

    return null;
  }

  onEvaluated(data) {
    const bonus = this.growth;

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
