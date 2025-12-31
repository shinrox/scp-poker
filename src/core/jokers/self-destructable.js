import Joker from './base.js';

export class SelfDestructableJoker extends Joker {
  name = 'Tic Tac';

  _price = 4;

  growth = 25;

  icon = 'gas-mask';

  get powerUps() {
    return [
      {
        icon: 'x',
        label: `[+${this.growth}]`,
        value: 1,
        field: 'currentMult',
      },
    ];
  }

  get description() {
    return `
      +${this.growth} Mult. -5 Mult per round, gains its sell price after last use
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
