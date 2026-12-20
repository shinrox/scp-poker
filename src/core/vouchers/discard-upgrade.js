import { msg } from '@lit/localize';
import { Voucher } from './base.js';

export class DiscardUpgrade extends Voucher {
  id = 'discard-upgrade';

  _price = 8;

  bonusDiscards = 1;

  icon = 'trash-simple';

  powerUps = [{ type: 'discard', value: '+1', icon: true }];

  get name() {
    return msg('Trash pile');
  }

  get description() {
    return msg('Increase player max discards');
  }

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
