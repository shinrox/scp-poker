import Joker from './base.js';

export class CardUpgradeJoker extends Joker {
  name = 'Card upgrade';

  bonusChips = 5;

  quality = 1;

  icon = 'up-out';

  powerUps = [{ icon: 'poker-chip', label: '+5', value: 1, field: 'chips' }];

  get description() {
    return `Every played card permanently gains +${this.bonusChips} chips when scored`;
  }

  onScored() {
    this._scoring = true;

    this.scores = [
      {
        icon: 'poker-chip-fill',
        value: `+${this.bonusChips}`,
      },
    ];

    return {
      action: 'updateCards',
      data: {
        chips: this.bonusChips,
      },
    };
  }
}
