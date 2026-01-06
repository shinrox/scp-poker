import { Voucher } from './base.js';

export class ShopDiscount extends Voucher {
  name = 'Discount';

  description = 'Shop items gets 20% cheaper';

  _price = 10;

  quality = 1;

  priceRatio = 0.8;

  icon = 'coin-vertical';

  powerUps = [{ type: 'price', value: '-20%', icon: true }];

  onBuy() {
    super.onBuy();
    return {
      base: 'game',
      data: {
        priceRatio: this.priceRatio,
      },
    };
  }
}
