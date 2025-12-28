import Joker from './base.js';

export class LowestHandRankJoker extends Joker {
  name = 'Minority power';

  bonusMultiplier = 2;

  icon = 'raised-fist';

  powerUps = [
    {
      icon: 'x',
      label: '[+2]',
      value: 1,
      field: 'currentMultiplier',
    },
  ];

  get description() {
    return `Adds <u>${this.bonusMultiplier} times</u> the rank of the <u>lowest</u> ranked card held in hand to Mult`;
  }

  onIndependent(data) {
    if (data.stationaryHand.length < 1) {
      return data;
    }

    const rankedCards = [...data.table.hand]
      .filter(item => !item.selected)
      .sort((a, b) => a.order - b.order);

    const [lowCard] = rankedCards;

    const bonus = this.bonusMultiplier * lowCard.chips;

    return {
      ...data,
      currentMultiplier: data.currentMultiplier + bonus,
    };
  }
}
