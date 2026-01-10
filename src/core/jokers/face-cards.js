import Joker from './base.js';

export class FaceJoker extends Joker {
  name = 'Face Joker';

  bonusMultiplier = 3;

  icon = 'upgrade-shop-items';

  powerUps = [
    {
      type: 'mult',
      value: '[+3]',
    },
  ];

  get description() {
    return `
      <p>
        Played <u>face cards</u> give <scp-power-up type="mult" value="+${this.bonusMultiplier}"></scp-power-up> when scored
      </p>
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
