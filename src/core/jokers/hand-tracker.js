import Joker from './base.js';

export class HandTrackerJoker extends Joker {
  hands = {};

  handName;

  rank;

  quality = 1;

  icon = 'detective-simple';

  powerUps = [
    {
      icon: 'x',
      label: '[+X]',
      value: 1,
      field: 'currentMultiplier',
    },
  ];

  get description() {
    return `
      Adds the number of times that <u>${this.handName}</u> has been played
       this round to Mult, currently ${this.bonusMultiplier}
    `;
  }

  constructor(data) {
    super(data);

    this.rank = data.rank;
    this.handName = data.name;
    this.name = `${data.name} Tracker`;
    this.bonusMultiplier = 0;

    if (this.rank === 3) {
      this.icon = 'native-american';
    }

    if (this.rank > 4) {
      this.quality = 2;
    }
  }

  onIndependent(data) {
    const { rank } = data.table.evaluated;
    let mult = 0;

    if (this.rank === rank) {
      this.bonusMultiplier += 1;
      mult = 1;
    }

    return {
      ...data,
      currentMultiplier: data.currentMultiplier + this.bonusMultiplier * mult,
    };
  }
}
