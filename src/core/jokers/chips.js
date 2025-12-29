import Joker from './base.js';

export class ChipsJoker extends Joker {
  name = 'Chips';

  bonusChips = 30;

  icon = 'old-freak';

  powerUps = [
    {
      icon: 'poker-chip',
      label: '+30',
      value: 30,
      field: 'currentChips',
    },
  ];

  get description() {
    return `<chips>+${this.bonusChips}</chips> Chips for each remaining <u>discard</u>`;
  }

  onEvaluated(data) {
    const bonus =
      this.bonusChips * (data.game.maxDiscards - data.player.discards);
    this._scoring = bonus > 0;

    if (this._scoring) {
      this.scores = [
        {
          icon: 'poker-chip-fill',
          value: `+${bonus}`,
        },
      ];
    }

    return {
      action: 'update',
      base: 'table',
      data: {
        currentChips: data.table.currentChips + bonus,
      },
    };
  }
}
