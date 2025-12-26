import { Voucher } from './base.js';

export class DiscardUpgrade extends Voucher {
  name = 'Trash pile';

  description = 'Increase player max discards';

  _price = 8;

  bonusDiscards = 1;

  quality = 0;

  icon = 'trash-simple';

  powerUps = [
    { icon: 'trash-simple', label: '+1', value: 1, field: 'maxDiscards' },
  ];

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
