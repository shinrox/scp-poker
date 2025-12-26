import Joker from './base.js';

export class CardUpgradeJoker extends Joker {
  name = 'Card upgrade';

  bonusChips = 5;

  quality = 1;

  icon = 'upgrade-up-out';

  powerUps = [{ icon: 'poker-chip', label: '+1', value: 1, field: 'chips' }];

  get description() {
    return `Every played card permanently gains +${this.bonusChips} chips when scored`;
  }

  onPlayed(data) {
    data.game.upgradeCards({
      chips: this.bonusChips,
    });
  }
}
