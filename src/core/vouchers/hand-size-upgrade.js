import { Voucher } from './base.js';

export class HandSizeUpgrade extends Voucher {
  name = 'Overhand';

  description = 'Increase max player hand size';

  price = 10;

  bonusHand = 1;

  quality = 0;

  onBuy(data) {
    return {
      base: 'game',
      data: {
        maxHandSize: data.game.maxHandSize + this.bonusHand,
      },
    };
  }
}
