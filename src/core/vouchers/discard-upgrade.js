import { Voucher } from './base.js';

export class DiscardUpgrade extends Voucher {
  name = 'Trash pile';

  description = 'Increase player max discards';

  price = 8;

  bonusDiscards = 1;

  quality = 0;

  onBuy(data) {
    return {
      base: 'game',
      data: {
        maxDiscards: data.game.maxDiscards + this.bonusDiscards,
      },
    };
  }
}
