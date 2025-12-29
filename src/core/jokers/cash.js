import Joker from './base.js';

export class CashJoker extends Joker {
  name = 'Trash Bank';

  bonusMultiplier = 2;

  cashRatio = 5;

  quality = 1;

  icon = 'piggy-bank';

  powerUps = [
    {
      icon: 'x',
      label: '[+2]',
      value: 2,
      field: 'currentMult',
    },
  ];

  get description() {
    return `
      <strong>+${this.bonusMultiplier}</strong> Mult for every
      <pds-icon
        size="sm"
        icon="currency-dollar"
        sprite="/src/icons/scp-icons.svg">
      </pds-icon>
      ${this.cashRatio} you have
    `;
  }

  onEvaluated(data) {
    const cashMult = Math.floor(data.player.chips / this.cashRatio);
    const bonus = this.bonusMultiplier * cashMult;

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
