import { msg } from '@lit/localize';
import Joker from './base.js';

export class LowestHandRankJoker extends Joker {
  id = 'lowest-hand';

  bonusMultiplier = 2;

  icon = 'raised-fist';

  get name() {
    return msg('Minority power');
  }

  powerUps = [
    {
      type: 'mult',
      value: '[+2]',
    },
  ];

  get description() {
    return `
      <p>
        ${msg('Adds')} <u>${this.bonusMultiplier} ${msg('times')}</u> ${msg('the chips of the')} <u>${msg('lowest')}</u> ${msg('ranked card held in hand to mult')}
      </p>
    `;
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
          type: 'mult',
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
