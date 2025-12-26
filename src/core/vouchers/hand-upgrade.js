import { Voucher } from './base.js';

export class HandUpgrade extends Voucher {
  name = 'Overstock';

  _price = 6;

  rank;

  upgrade;

  quality = 1;

  icon = 'upgrade-poker-hand';

  powerUps = [{ icon: 'hand', label: '+1', value: 1, field: 'payoutTable' }];

  constructor(data) {
    super();
    const { rank, name, upgrade } = data;
    this.rank = rank;
    this.handName = name;
    this.name = `${name} lvl up`;
    this.upgrade = upgrade;

    if (rank > 4) {
      this._price = 10;
      this.quality = 2;
    }
  }

  get description() {
    return `Upgrade ${this.handName} hand, +${this.upgrade[0]} chips and +${this.upgrade[1]} mult`;
  }

  onBuy(data) {
    super.onBuy();
    const { payoutTable } = data.game;
    const [bonusChips, bonusMult] = this.upgrade;

    const { score, multiplier } = payoutTable[this.rank];

    return {
      base: 'game',
      data: {
        payoutTable: {
          ...payoutTable,
          [this.rank]: {
            ...payoutTable[this.rank],
            score: score + bonusChips,
            multiplier: multiplier + bonusMult,
          },
        },
      },
    };
  }
}
