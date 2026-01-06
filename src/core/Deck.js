import { getRandom } from './utils/index.js';

class Deck {
  suits = Object.freeze({
    CLUBS: 'c',
    DIAMOND: 'd',
    HEART: 'h',
    SPADE: 's',
  });

  values = [
    { lvl: 1, label: '2', displayValue: '2', chips: 2 },
    { lvl: 1, label: '3', displayValue: '3', chips: 3 },
    { lvl: 1, label: '4', displayValue: '4', chips: 4 },
    { lvl: 1, label: '5', displayValue: '5', chips: 5 },
    { lvl: 1, label: '6', displayValue: '6', chips: 6 },
    { lvl: 1, label: '7', displayValue: '7', chips: 7 },
    { lvl: 1, label: '8', displayValue: '8', chips: 8 },
    { lvl: 1, label: '9', displayValue: '9', chips: 9 },
    { lvl: 1, label: 'T', displayValue: '10', chips: 10 },
    { lvl: 1, label: 'J', displayValue: 'J', chips: 10 },
    { lvl: 1, label: 'Q', displayValue: 'Q', chips: 10 },
    { lvl: 1, label: 'K', displayValue: 'K', chips: 10 },
    { lvl: 1, label: 'A', displayValue: 'A', chips: 11 },
  ];

  _mappedCards = {};

  _deck = [];

  constructor() {
    this.createDeck();
  }

  createCards(suit) {
    this._mappedCards[suit] = this._mappedCards[suit] || {};

    return this.values.map((card, order) => {
      this._mappedCards[suit] = {
        ...this._mappedCards[suit],
        [card.label]: {
          ...card,
          ...this._mappedCards[suit][card.label],
          id: crypto.randomUUID(),
          value: `${card.label}${suit}`,
          graveyard: false,
          selected: false,
          suit,
          order,
        },
      };

      return this._mappedCards[suit][card.label];
    });
  }

  createDeck() {
    const suits = Object.values(this.suits);

    this._deck = suits.flatMap(suit => this.createCards(suit));

    return this._deck;
  }

  reset() {
    return this.createDeck();
  }

  getDeck() {
    return this._deck;
  }

  shuffle() {
    return this._deck.sort(() => Math.random() - 0.5);
  }

  dealCards(count) {
    if (count >= this._deck.length) {
      return this._deck.splice(0, this._deck.length);
    }

    const cards = [];
    let maxIdx = this._deck.length;

    for (let i = 0; i < count; i += 1) {
      maxIdx -= 1;

      const idx = getRandom({ max: maxIdx });
      const [card] = this._deck.splice(idx, 1);
      cards.push({
        ...card,
        dealing: true,
      });
    }
    return cards;
  }

  updateGraveyard(cards) {
    cards.forEach(card => {
      const { label, suit } = card;
      this._mappedCards[suit][label].graveyard = true;
      this._mappedCards[suit][label].selected = false;
    });
  }

  increaseCardChips(cards, chips) {
    cards.forEach(card => {
      const { label, suit } = card;
      this._mappedCards[suit][label].chips += chips;
      this._mappedCards[suit][label].lvl += 1;
    });
  }

  getMappedCards() {
    return this._mappedCards;
  }
}

export default Deck;
