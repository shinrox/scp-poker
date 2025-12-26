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
      field: 'currentMultiplier',
    },
  ];

  get description() {
    return `
      Played <u>face cards</u> give <mult>+${this.bonusMultiplier}</mult>
       Mult when scored
    `;
  }

  onScored(data) {
    let bonus = 0;

    if (data.card.order > 8) {
      bonus += this.bonusMultiplier;
    }

    return {
      ...data,
      currentMultiplier: data.currentMultiplier + bonus,
    };
  }
}
