import Joker from './base.js';

export class CardUpgradeJoker extends Joker {
  name = 'Card upgrade';

  bonusChips = 5;

  quality = 1;

  icon = 'up-out';

  get powerUps() {
    return [{ type: 'chips', value: `+${this.bonusChips}` }];
  }

  get description() {
    return `Upgrade played card when scored.
      <p>+${this.bonusChips} chips per lvl</p>
      <p>máx lvl. 10</p>
      `;
  }

  onScored(data) {
    const validCards = data.table.hand.filter(
      item => item.selected && item.lvl < 10,
    );

    this._scoring = validCards.length > 0;

    if (this._scoring) {
      this.scores = [
        {
          type: 'chips',
          value: `+${this.bonusChips}`,
        },
      ];
    }

    return {
      action: 'updateCards',
      data: {
        validCards,
        chips: this.bonusChips,
      },
    };
  }
}
