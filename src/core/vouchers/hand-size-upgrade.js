import { msg } from '@lit/localize';
import { Voucher } from './base.js';

export class HandSizeUpgrade extends Voucher {
  id = 'hand-size-upgrade';

  _price = 10;

  bonusHand = 1;

  icon = 'upgrade-max-hand-size';

  powerUps = [{ type: 'hand', value: '+1', icon: true }];

  get name() {
    return msg('Big hand');
  }

  get description() {
    return msg('Increase player max hand size +1');
  }

  onBuy(data) {
    super.onBuy();
    return {
      base: 'game',
      data: {
        maxHandSize: data.game.maxHandSize + this.bonusHand,
      },
    };
  }
}
