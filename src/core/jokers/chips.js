import Joker from './base.js';

export class ChipsJoker extends Joker {
  name = 'Chips';

  bonusChips = 30;

  icon = 'old-freak';

  powerUps = [
    {
      type: 'chips',
      value: '+30',
    },
  ];

  get description() {
    return `
      <p>
        <scp-power-up type="chips" value="+${this.bonusChips}"></scp-power-up> for each remaining <u>discard</u>
      </p>
    `;
  }

  onEvaluated(data) {
    const bonus =
      this.bonusChips * (data.game.maxDiscards - data.player.discards);
    this._scoring = bonus > 0;

    if (this._scoring) {
      this.scores = [
        {
          type: 'chips',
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
