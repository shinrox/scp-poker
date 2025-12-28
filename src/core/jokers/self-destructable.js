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
        field: 'currentMultiplier',
      },
    ];
  }

  get description() {
    return `
      +${this.growth} Mult. -5 Mult per round
    `;
  }

  onRoundEnd(data) {
    this.growth -= 5;

    if (this.growth <= 0) {
      this.growth = 0;
      data.removeJoker(this.uuid);
    }
  }

  onIndependent(data) {
    const addMult = this.growth;
    return {
      ...data,
      currentMultiplier: data.currentMultiplier + addMult,
    };
  }
}
