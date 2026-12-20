import { msg, str } from '@lit/localize';
import Joker from './base.js';

export class HandTrackerJoker extends Joker {
  hands = {};

  handName;

  rank;

  quality = 1;

  icon = 'detective-simple';

  get id() {
    return `hand-tracker-${this.rank}`;
  }

  get name() {
    return msg(str`${this.handName} Tracker`);
  }

  get description() {
    return `
      <p>
        ${msg('Adds the number of times that')} <u>${this.handName}</u>
        ${msg('has been played to Mult.')}
        ${msg('Curr.')} <scp-power-up type="mult" value="+${this.bonusMultiplier}"></scp-power-up>
      </p>
    `;
  }

  get powerUps() {
    return [
      {
        type: 'mult',
        value: `[+${this.bonusMultiplier}]`,
      },
    ];
  }

  constructor(data) {
    super();

    this.rank = data.rank;
    this.handName = data.name;
    this.bonusMultiplier = 0;

    if (this.rank === 3) {
      this.icon = 'native-american';
    }

    if (this.rank > 4) {
      this.quality = 2;
    }
  }

  onPicked(data) {
    const played = data.table.payoutTable[this.rank].timesPlayed;
    this.bonusMultiplier = played;
  }

  onEvaluated(data) {
    const { rank } = data.table.evaluated;
    let mult = 0;

    if (this.rank === rank) {
      this.bonusMultiplier += 1;
      mult = 1;
    }

    const bonus = this.bonusMultiplier * mult;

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
