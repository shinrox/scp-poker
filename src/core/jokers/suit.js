import { msg, str } from '@lit/localize';
import Joker from './base.js';
import { ICONS_SPRITE } from '../utils/paths.js';

export class SuitJoker extends Joker {
  suit;

  bonusMultiplier = 3;

  get id() {
    return `suit-${this.suit}`;
  }

  get icon() {
    return `suit-${this.suit}`;
  }

  get descriptionIcon() {
    return `suit-${this.suit}`;
  }

  get iconColor() {
    const redSuits = ['h', 'd'];

    if (redSuits.includes(this.suit)) {
      return 'color: var(--color-danger-500);';
    }

    return '';
  }

  powerUps = [
    {
      type: 'mult',
      value: '[+3]',
    },
  ];

  constructor({ suit }) {
    super();

    this.suit = suit;
  }

  get suitName() {
    const names = {
      d: 'Diamonds',
      c: 'Clubs',
      s: 'Spades',
      h: 'Hearts',
    };

    return names[this.suit] || '';
  }

  get name() {
    return msg(str`${this.suitName} Mult`);
  }

  get description() {
    return `
      <p>
        ${msg('Played cards with')}
          <scp-icon sprite="${ICONS_SPRITE}"
          size="xs"
          style="${this.iconColor}"
          icon="${this.descriptionIcon}"></scp-icon>
        ${msg('suit give')} <scp-power-up type="mult" value="+${this.bonusMultiplier}"></scp-power-up> ${msg('when scored')}
      </p>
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
