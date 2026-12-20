import { msg } from '@lit/localize';
import { Voucher } from './base.js';

export class MaxHandUpgrade extends Voucher {
  id = 'max-hand-upgrade';

  _price = 10;

  bonusHand = 1;

  icon = 'hand';

  powerUps = [{ type: 'hand', value: '+1', icon: true }];

  get name() {
    return msg('Hands Up');
  }

  get description() {
    return msg('Increase player max hands +1');
  }

  onBuy(data) {
    super.onBuy();
    return {
      base: 'game',
      data: {
        maxHands: data.game.maxHands + this.bonusHand,
      },
    };
  }
}
