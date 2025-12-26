import { Voucher } from './base.js';

export class ShopItemsUpgrade extends Voucher {
  name = 'Shop Upgrade';

  _price = 10;

  quality = 0;

  bonusItems = 1;

  icon = 'upgrade-shop-items';

  powerUps = [
    { icon: 'jester-hat', label: '+1', value: 1, field: 'maxShopJokers' },
  ];

  get description() {
    return `Add ${this.bonusItems} joker slots at shop`;
  }

  onBuy(data) {
    super.onBuy();
    return {
      base: 'game',
      data: {
        maxShopJokers: data.game.maxShopJokers + this.bonusItems,
      },
    };
  }
}
