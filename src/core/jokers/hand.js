import { msg, str } from '@lit/localize';
import Joker from './base.js';

export class HandJoker extends Joker {
  _price = 3;

  rank;

  possibleMatches = [];

  bonusMultiplier = 3;

  quality = 1;

  icon = 'tracker';

  get id() {
    return `hand-${this.rank}`;
  }

  get name() {
    return msg(str`${this.handName} Mult`);
  }

  get powerUps() {
    return [
      {
        type: 'mult',
        value: `[+${this.bonusMultiplier}]`,
      },
    ];
  }

  get description() {
    const prefix =
      this.possibleMatches.length > 1 ? msg('contains') : msg('is');

    return `
      <p>
        <scp-power-up type="mult" value="+${this.bonusMultiplier}"></scp-power-up>
        ${msg('if played hand')} ${prefix} <u>${this.handName}</u>
      </p>
    `;
  }

  constructor(data) {
    super();
    const { rank, name, possibleMatches = [] } = data;
    this.rank = rank;
    this.handName = name;
    this.possibleMatches = [this.rank, ...possibleMatches];

    if (this.rank === 3) {
      this.icon = 'native-american';
    }

    if (rank > 4) {
      this._price = 5;
      this.bonusMultiplier = 5;
      this.quality = 2;
    }
  }

  onEvaluated(data) {
    const { rank } = data.table.evaluated;

    let hasHand = 0;
    if (this.possibleMatches.includes(rank)) {
      hasHand = 1;
    }

    const bonus = hasHand * this.bonusMultiplier;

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
