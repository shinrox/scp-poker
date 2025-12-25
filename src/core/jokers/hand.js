import Joker from './base.js';

export class HandJoker extends Joker {
  price = 3;

  rank;

  possibleMatches = [];

  bonusMultiplier = 3;

  quality = 1;

  constructor(data) {
    super(data);
    const { rank, name, possibleMatches = [] } = data;
    this.rank = rank;
    this.handName = name;
    this.name = `${name} Mult`;
    this.possibleMatches = [this.rank, ...possibleMatches];

    if (rank > 4) {
      this.price = 5;
      this.bonusMultiplier = 5;
      this.quality = 2;
    }
  }

  get description() {
    const prefix = this.possibleMatches.length > 1 ? 'contains a' : 'is a';
    return `<mult>+${this.bonusMultiplier}</mult> Mult if played hand ${prefix} <u>${this.handName}</u>`;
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
