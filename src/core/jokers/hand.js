import Joker from './base.js';

export class HandJoker extends Joker {
  _price = 3;

  rank;

  possibleMatches = [];

  bonusMultiplier = 3;

  quality = 1;

  icon = 'tracker';

  powerUps = [
    {
      icon: 'x',
      label: '[+X]',
      value: 1,
      field: 'currentMultiplier',
    },
  ];

  get description() {
    const prefix = this.possibleMatches.length > 1 ? 'contains a' : 'is a';
    return `<mult>+${this.bonusMultiplier}</mult> Mult if played hand ${prefix} <u>${this.handName}</u>`;
  }

  constructor(data) {
    super(data);
    const { rank, name, possibleMatches = [] } = data;
    this.rank = rank;
    this.handName = name;
    this.name = `${name} Mult`;
    this.possibleMatches = [this.rank, ...possibleMatches];

    if (this.rank === 3) {
      this.icon = 'native-american';
    }

    if (rank > 4) {
      this._price = 5;
      this.bonusMultiplier = 5;
      this.quality = 2;
    }
  }

  onIndependent(data) {
    const { rank } = data.table.evaluated;

    let hasHand = 0;
    if (this.possibleMatches.includes(rank)) {
      hasHand = 1;
    }

    return {
      ...data,
      currentMultiplier:
        data.currentMultiplier + hasHand * this.bonusMultiplier,
    };
  }
}
