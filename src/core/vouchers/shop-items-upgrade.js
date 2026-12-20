import { msg, str } from '@lit/localize';
import { Voucher } from './base.js';

export class ShopItemsUpgrade extends Voucher {
  id = 'shop-items-upgrade';

  _price = 10;

  bonusItems = 1;

  icon = 'upgrade-shop-items';

  powerUps = [{ type: 'joker', value: '+1', icon: true }];

  get name() {
    return msg('Clown Car');
  }

  get description() {
    return msg(str`Add ${this.bonusItems} joker slots at shop`);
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
