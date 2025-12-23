import Joker from './base.js';

export class HandTrackerJoker extends Joker {
  hands = {};

  handName;

  rank;

  constructor(data) {
    super(data);

    this.rank = data.rank;
    this.handName = data.name;
    this.name = `${data.name} Tracker`;
  }

  get description() {
    return `
      Adds the number of times that <u>${this.handName}</u> has been played
       this round to Mult
    `;
  }

  onIndependent(data) {
    const { rank } = data.table.evaluated;
    let mult = 0;

    this.hands[rank] = this.hands[rank] || 0;

    this.hands[rank] += 1;

    if (this.rank === rank) {
      mult = 1;
    }

    return {
      ...data,
      currentMultiplier: data.currentMultiplier + this.hands[rank] * mult,
    };
  }
}
