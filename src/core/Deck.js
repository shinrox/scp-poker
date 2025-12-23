import { getRandom } from './utils/index.js';

class Deck {
  suits = Object.freeze({
    CLUBS: 'c',
    DIAMOND: 'd',
    HEART: 'h',
    SPADE: 's',
  });

  values = [
    { label: '2', displayValue: '2', points: 2 },
    { label: '3', displayValue: '3', points: 3 },
    { label: '4', displayValue: '4', points: 4 },
    { label: '5', displayValue: '5', points: 5 },
    { label: '6', displayValue: '6', points: 6 },
    { label: '7', displayValue: '7', points: 7 },
    { label: '8', displayValue: '8', points: 8 },
    { label: '9', displayValue: '9', points: 9 },
    { label: 'T', displayValue: '10', points: 10 },
    { label: 'J', displayValue: 'J', points: 10 },
    { label: 'Q', displayValue: 'Q', points: 10 },
    { label: 'K', displayValue: 'K', points: 10 },
    { label: 'A', displayValue: 'A', points: 11 },
  ];

  _mappedCards = {};

  _deck = [];

  constructor() {
    this.createDeck();
  }

  createCards(suit, deck) {
    this.values.forEach((card, order) => {
      this._mappedCards[suit] = {
        ...this._mappedCards[suit],
        [card.label]: {
          ...card,
          id: crypto.randomUUID(),
          value: `${card.label}${suit}`,
          graveyard: false,
          suit,
          order,
          lvl: 1,
          selected: false,
        },
      };

      deck.push(this._mappedCards[suit][card.label]);
    });
  }

  createDeck() {
    const suits = Object.values(this.suits);
    const deck = [];

    suits.forEach(suit => {
      this._mappedCards[suit] = this._mappedCards[suit] || {};
      this.createCards(suit, deck);
    });

    this._deck = deck;

    return this._deck;
  }

  getDeck() {
    return this._deck;
  }

  shuffle() {
    return this._deck.sort(() => Math.random() - 0.5);
  }

  dealCards(count) {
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
    });
  }

  getMappedCards() {
    return this._mappedCards;
  }
}

export default Deck;
