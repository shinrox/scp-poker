import { msg } from '@lit/localize';
import { Voucher } from './base.js';

export class MaxPlayingHandUpgrade extends Voucher {
  id = 'max-playing-hand-upgrade';

  _price = 10;

  bonusHand = 1;

  icon = 'card-stack';

  iconRotate = '90';

  powerUps = [{ type: 'card', value: '+1', icon: true, iconRotate: '90' }];

  get name() {
    return msg('Plus Hand');
  }

  get description() {
    return msg('Increase playing hand size +1');
  }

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
