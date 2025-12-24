import { Voucher } from './base.js';

export class ShopItemsUpgrade extends Voucher {
  name = 'Shop Upgrade';

  price = 10;

  quality = 0;

  bonusItems = 1;

  get description() {
    return `Add ${this.bonusItems} joker slots at shop`;
  }

  onBuy(data) {
    return {
      base: 'game',
      data: {
        maxShopJokers: data.game.maxShopJokers + this.bonusItems,
      },
    };
  }
}
