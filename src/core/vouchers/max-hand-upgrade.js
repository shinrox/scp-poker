import { Voucher } from './base.js';

export class MaxHandUpgrade extends Voucher {
  name = 'Overstock';

  description = 'Increase max player hands';

  price = 10;

  bonusHand = 1;

  quality = 0;

  onBuy(data) {
    return {
      base: 'game',
      data: {
        maxHands: data.game.maxHands + this.bonusHand,
      },
    };
  }
}
