import { Voucher } from './base.js';

export class HandUpgrade extends Voucher {
  name = 'Overstock';

  _price = 6;

  rank;

  upgrade;

  quality = 1;

  icon = 'upgrade-poker-hand';

  get powerUps() {
    return [
      { type: 'chips', value: `+${this.upgrade[0]}` },
      { type: 'mult', value: `+${this.upgrade[1]}` },
    ];
  }

  get description() {
    return `Upgrade ${this.handName} hand, +${this.upgrade[0]} chips and +${this.upgrade[1]} mult`;
  }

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

  onBuy(data) {
    super.onBuy();
    const { payoutTable } = data.table;
    const [bonusChips, bonusMult] = this.upgrade;

    const hand = payoutTable[this.rank];

    const { score, multiplier, lvl } = hand;

    return {
      base: 'table',
      data: {
        payoutTable: {
          ...payoutTable,
          [this.rank]: {
            ...hand,
            score: score + bonusChips,
            multiplier: multiplier + bonusMult,
            lvl: lvl + 1,
          },
        },
      },
    };
  }
}
