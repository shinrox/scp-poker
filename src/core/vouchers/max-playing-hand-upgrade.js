import { Voucher } from './base.js';

export class MaxPlayingHandUpgrade extends Voucher {
  name = 'Big Hand';

  description = 'Increase playing hand size +1';

  _price = 10;

  bonusHand = 1;

  quality = 0;

  icon = 'card-stack';

  iconRotate = '90';

  powerUps = [{ icon: 'plus', label: '+1', value: 1, field: 'maxPlayingHand' }];

  onBuy(data) {
    super.onBuy();
    return {
      base: 'game',
      data: {
        maxPlayingHand: data.game.maxPlayingHand + this.bonusHand,
      },
    };
  }
}
