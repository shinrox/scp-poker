import Joker from './base.js';

export class FaceJoker extends Joker {
  name = 'Face Joker';

  bonusMultiplier = 3;

  icon = 'upgrade-shop-items';

  powerUps = [
    {
      icon: 'x',
      label: '[+3]',
      value: 1,
      field: 'currentMult',
    },
  ];

  get description() {
    return `
      Played <u>face cards</u> give <mult>+${this.bonusMultiplier}</mult>
       Mult when scored
    `;
  }

  onEvaluated(data) {
    let bonus = 0;

    data.table.hand.forEach(item => {
      if (item.scoring && item.order > 8) {
        bonus += this.bonusMultiplier;
      }
    });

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
