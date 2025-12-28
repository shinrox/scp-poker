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
      field: 'currentMultiplier',
    },
  ];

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
