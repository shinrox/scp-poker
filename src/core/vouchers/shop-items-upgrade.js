import { Voucher } from './base.js';

export class ShopItemsUpgrade extends Voucher {
  name = 'Clown Car';

  _price = 10;

  bonusItems = 1;

  icon = 'upgrade-shop-items';

  powerUps = [{ type: 'joker', value: '+1', icon: true }];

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
