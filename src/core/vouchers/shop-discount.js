import { Voucher } from './base.js';

export class ShopDiscount extends Voucher {
  name = 'Discount';

  description = 'Shop items gets 20% cheaper';

  _price = 10;

  quality = 1;

  priceRatio = 0.8;

  icon = 'coin-vertical';

  powerUps = [
    { icon: 'coin-vertical', label: '+1', value: 0.8, field: 'priceRatio' },
  ];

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
