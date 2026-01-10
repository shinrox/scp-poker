import Joker from './base.js';

export class NoDiscardsJoker extends Joker {
  name = 'No discards left';

  bonusMultiplier = 10;

  icon = 'trash-simple';

  powerUps = [
    {
      type: 'mult',
      value: '[+10]',
    },
  ];

  get description() {
    return `
      <p>
        <scp-power-up type="mult" value="+${this.bonusMultiplier}"></scp-power-up> when <u>0</u> discards remaining
      </p>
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
          type: 'mult',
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
