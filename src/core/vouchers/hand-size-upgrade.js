import { Voucher } from './base.js';

export class HandSizeUpgrade extends Voucher {
  name = 'Big hand';

  description = 'Increase player max hand size +1';

  _price = 10;

  bonusHand = 1;

  icon = 'upgrade-max-hand-size';

  powerUps = [{ type: 'hand', value: '+1', icon: true }];

  onBuy(data) {
    super.onBuy();
    return {
      base: 'game',
      data: {
        maxHandSize: data.game.maxHandSize + this.bonusHand,
      },
    };
  }
}
