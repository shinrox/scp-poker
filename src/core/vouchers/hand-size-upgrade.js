import { Voucher } from './base.js';

export class HandSizeUpgrade extends Voucher {
  name = 'Overhand';

  description = 'Increase +1 max player hand size';

  _price = 10;

  bonusHand = 1;

  icon = 'upgrade-max-hand-size';

  quality = 0;

  powerUps = [{ icon: 'hand', label: '+1', value: 1, field: 'maxHandSize' }];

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
