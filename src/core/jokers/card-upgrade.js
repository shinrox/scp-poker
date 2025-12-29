import Joker from './base.js';

export class CardUpgradeJoker extends Joker {
  name = 'Card upgrade';

  bonusChips = 5;

  quality = 1;

  icon = 'upgrade-up-out';

  powerUps = [{ icon: 'poker-chip', label: '+5', value: 1, field: 'chips' }];

  get description() {
    return `Every played card permanently gains +${this.bonusChips} chips when scored`;
  }

  onScored(data) {
    const updatedCards = data.table.hand.map(item => {
      if (item.scoring) {
        this._scoring = true;
        return {
          ...item,
          chips: item.chips + this.bonusChips,
        };
      }

      return item;
    });

    if (this._scoring) {
      this.scores = [
        {
          icon: 'poker-chip-fill',
          value: `+${this.bonusChips}`,
        },
      ];
    }

    return {
      action: 'updateCards',
      data: updatedCards,
    };
  }
}
