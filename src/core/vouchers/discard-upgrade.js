import { Voucher } from './base.js';

export class DiscardUpgrade extends Voucher {
  name = 'Trash pile';

  description = 'Increase player max discards';

  _price = 8;

  bonusDiscards = 1;

  icon = 'trash-simple';

  powerUps = [{ type: 'discard', value: '+1', icon: true }];

  onBuy(data) {
    super.onBuy();
    return {
      base: 'game',
      data: {
        maxDiscards: data.game.maxDiscards + this.bonusDiscards,
      },
    };
  }
}
