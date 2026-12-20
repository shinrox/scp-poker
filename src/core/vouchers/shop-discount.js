import { msg } from '@lit/localize';
import { Voucher } from './base.js';

export class ShopDiscount extends Voucher {
  id = 'shop-discount';

  _price = 10;

  quality = 1;

  priceRatio = 0.8;

  icon = 'coin-vertical';

  powerUps = [{ type: 'price', value: '-20%', icon: true }];

  get name() {
    return msg('Discount');
  }

  get description() {
    return msg('Shop items gets 20% cheaper');
  }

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
