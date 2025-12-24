import Joker from './base.js';

export class SuitJoker extends Joker {
  suit;

  icon;

  bonusMultiplier = 3;

  constructor({ suit }) {
    super();

    this.suit = suit;

    this.name = `Suit ${suit} Mult`;

    this.icon = suit;
  }

  get description() {
    return `
      Played cards with <pds-icon icon="${this.icon}"></pds-icon> suit give
      <strong>+${this.bonusMultiplier}</strong> Mult when scored
      `;
  }

  onScored(data) {
    let clubCount = 0;

    if (data.card.suit === this.suit) {
      clubCount += 1;
    }

    return {
      ...data,
      currentMultiplier: data.currentMultiplier + clubCount * 3,
    };
  }
}
