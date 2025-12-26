import Joker from './base.js';

export class SuitJoker extends Joker {
  suit;

  bonusMultiplier = 3;

  icon = 'buffalo-skull';

  powerUps = [
    {
      icon: 'x',
      label: '[+3]',
      value: 1,
      field: 'currentMultiplier',
    },
  ];

  constructor({ suit }) {
    super();

    this.suit = suit;

    this.name = `Suit ${suit} Mult`;
  }

  get description() {
    return `
      Played cards with <pds-icon icon="${this.suit}"></pds-icon> suit give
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
