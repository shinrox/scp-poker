import Joker from './base.js';

export class MultJoker extends Joker {
  name = 'Mult';

  _price = 2;

  bonusMultiplier = 4;

  icon = 'up-out';

  powerUps = [
    {
      type: 'mult',
      value: '[+4]',
    },
  ];

  get description() {
    return `
      <p>
        <scp-power-up type="mult" value="+${this.bonusMultiplier}"></scp-power-up>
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
