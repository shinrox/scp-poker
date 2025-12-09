import { createCard } from './Card.js';

class Deck {
  suits = Object.freeze({
    HEART: 'h',
    DIAMOND: 'd',
    CLUBS: 'c',
    SPADE: 's',
  });

  values = ['2', '3', '4', '5', '6', '7', '8', '9', 'T', 'J', 'Q', 'K', 'A'];

  _mappedCards = {};

  _deck = [];

  constructor() {
    this.createDeck();
  }

  createDeck() {
    const suits = Object.values(this.suits);

    const deck = this.values.reduce((acc, card) => {
      suits.forEach(suit => {
        const code = `${card}${suit}`;
        this._mappedCards[code] = createCard(card, suit);
        acc.push(this._mappedCards[code]);
      });

      return acc;
    }, []);

    this._deck = deck;

    return this._deck;
  }

  getDeck() {
    return this._deck;
  }

  getCardByCode(code) {
    return this._mappedCards[code];
  }

  shuffle() {
    return this._deck.sort(() => Math.random() - 0.5);
  }

  dealCards(count) {
    const cards = this._deck.splice(0, count);
    return cards;
  }
}

export default Deck;
