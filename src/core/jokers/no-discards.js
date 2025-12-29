import Joker from './base.js';

export class NoDiscardsJoker extends Joker {
  name = 'No discards left';

  bonusMultiplier = 10;

  icon = 'trash-simple';

  powerUps = [
    {
      icon: 'x',
      label: '[+10]',
      value: 1,
      field: 'currentMult',
    },
  ];

  get description() {
    return `
      <mult>+${this.bonusMultiplier}</mult> Mult when <u>0</u> discards remaining
    `;
  }

  onEvaluated(data) {
    let bonus = 0;
    if (data.player.discardsLeft === 0) {
      bonus = this.bonusMultiplier;
    }

    this._scoring = bonus > 0;

    if (this._scoring) {
      this.scores = [
        {
          icon: 'x',
          value: `+${bonus}`,
        },
      ];
    }

    return {
      action: 'update',
      base: 'table',
      data: {
        currentMult: data.table.currentMult + bonus,
      },
    };
  }
}
