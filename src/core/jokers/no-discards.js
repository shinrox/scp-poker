import Joker from './base.js';

export class NoDiscardsJoker extends Joker {
  name = 'No discards left';

  bonusMultiplier = 10;

  icon = 'trash-simple';

  powerUps = [
    {
      icon: 'x',
      label: '[+10]',
      value: 1,
      field: 'currentMultiplier',
    },
  ];

  get description() {
    return `
      <mult>+${this.bonusMultiplier}</mult> Mult when <u>0</u> discards remaining
    `;
  }

  onIndependent(data) {
    let qualifies = 0;
    if (data.player.discards === 0) {
      qualifies = this.bonusMultiplier;
    }

    return {
      ...data,
      currentMultiplier: data.currentMultiplier + qualifies,
    };
  }
}
