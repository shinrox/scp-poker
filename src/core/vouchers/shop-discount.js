import { Voucher } from './base.js';

export class ShopDiscount extends Voucher {
  name = 'Discount';

  description = 'Shop items are 20% cheaper';

  price = 10;

  quality = 1;

  priceRatio = 0.8;

  onBuy(data) {
    return {
      base: 'game',
      data: {
        priceRatio: data.game.priceRatio * this.priceRatio,
      },
    };
  }
}
