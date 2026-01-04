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
      field: 'currentMult',
    },
  ];

  get description() {
    return `Adds <u>${this.bonusMultiplier} times</u> the chips of the <u>lowest</u> ranked card held in hand to Mult`;
  }

  onEvaluated(data) {
    const rankedCards = data.table.hand.filter(item => !item.selected);

    if (rankedCards.length < 1) {
      return null;
    }

    rankedCards.sort((a, b) => a.order - b.order);

    const [lowCard] = rankedCards;

    const bonus = this.bonusMultiplier * lowCard.chips;

    this._scoring = bonus > 0;

    if (this._scoring) {
      this.scores = [
        {
          icon: 'x',
          value: `+${bonus}`,
        },
      ];
    }

    return {
      action: 'update',
      base: 'table',
      data: {
        currentMult: data.table.currentMult + bonus,
      },
    };
  }
}
