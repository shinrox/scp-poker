import Joker from './base.js';

export class MultJoker extends Joker {
  name = 'Mult';

  _price = 2;

  bonusMultiplier = 4;

  icon = 'up-out';

  powerUps = [
    {
      icon: 'x',
      label: '[+4]',
      value: 1,
      field: 'currentMult',
    },
  ];

  get description() {
    return `
      <mult>+${this.bonusMultiplier}</mult> Mult
    `;
  }

  onEvaluated(data) {
    this._scoring = true;

    this.scores = [
      {
        icon: 'x',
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
