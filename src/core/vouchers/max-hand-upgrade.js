import { Voucher } from './base.js';

export class MaxHandUpgrade extends Voucher {
  name = 'Overstock';

  description = 'Increase max player hands';

  _price = 10;

  bonusHand = 1;

  quality = 0;

  icon = 'hand';

  powerUps = [{ icon: 'hand', label: '+1', value: 1, field: 'maxHands' }];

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
