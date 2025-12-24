import Joker from './base.js';

export class CardUpgradeJoker extends Joker {
  name = 'Card upgrade';

  bonusChips = 5;

  quality = 1;

  get description() {
    return `Every played card permanently gains +${this.bonusChips} chips when scored`;
  }

  onPlayed(data) {
    data.game.upgradeCards({
      chips: this.bonusChips,
    });
  }
}
