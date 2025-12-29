import Joker from './base.js';

export class SuitJoker extends Joker {
  suit;

  bonusMultiplier = 3;

  get icon() {
    return `suit-${this.suit}`;
  }

  get descriptionIcon() {
    return `suit-${this.suit}`;
  }

  get iconColor() {
    const redSuits = ['h', 'd'];

    if (redSuits.includes(this.suit)) {
      return 'icon-danger';
    }

    return '';
  }

  powerUps = [
    {
      icon: 'x',
      label: '[+3]',
      value: 1,
      field: 'currentMult',
    },
  ];

  constructor({ suit }) {
    super();

    this.suit = suit;

    this.name = `Suit ${suit} Mult`;
  }

  get description() {
    return `
      Played cards with
        <pds-icon sprite="/src/icons/scp-icons.svg"
        size="xs"
        class="${this.iconColor}"
        icon="${this.descriptionIcon}"></pds-icon>
      suit give <strong>+${this.bonusMultiplier}</strong> Mult when scored
      `;
  }

  onEvaluated(data) {
    const validCards = data.table.hand.filter(
      item => item.scoring && item.suit === this.suit,
    );

    const bonus = validCards.length * this.bonusMultiplier;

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
