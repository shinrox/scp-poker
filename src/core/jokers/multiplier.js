import Joker from './base.js';

export class MultJoker extends Joker {
  name = 'Mult';

  price = 2;

  bonusMultiplier = 4;

  get description() {
    return `
      <mult>+${this.bonusMultiplier}</mult> Mult
    `;
  }

  onIndependent(data) {
    return {
      ...data,
      currentMultiplier: data.currentMultiplier + this.bonusMultiplier,
    };
  }
}
