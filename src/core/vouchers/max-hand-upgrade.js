import { Voucher } from './base.js';

export class MaxHandUpgrade extends Voucher {
  name = 'Hands Up';

  description = 'Increase player max hands +1';

  _price = 10;

  bonusHand = 1;

  icon = 'hand';

  powerUps = [{ type: 'hand', value: '+1', icon: true }];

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
