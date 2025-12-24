import Joker from './base.js';

export class FaceJoker extends Joker {
  name = 'Face Joker';

  bonusMultiplier = 3;

  get description() {
    return `
      Played <u>face cards</u> give <mult>+${this.bonusMultiplier}</mult>
       Mult when scored
    `;
  }

  onScored(data) {
    let acesCounted = 0;

    if (data.card.order > 8) {
      acesCounted += 1;
    }

    return {
      ...data,
      currentMultiplier:
        data.currentMultiplier + acesCounted * this.bonusMultiplier,
    };
  }
}
