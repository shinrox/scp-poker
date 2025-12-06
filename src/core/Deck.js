class Deck {
  deck = [];

  suites = Object.freeze({
    HEART: 'h',
    DIAMOND: 'd',
    CLUBS: 'c',
    SPADE: 's',
  });

  values = ['2', '3', '4', '5', '6', '7', '8', '9', 'T', 'J', 'Q', 'K', 'A'];

  constructor() {
    this.deck = this._createDeck();
  }

  _createDeck() {
    const deck = [];
    for (const suit of Object.values(this.suites)) {
      for (const letters of this.values) {
        deck.push(`${letters}${suit}`);
      }
    }

    return deck;
  }

  shuffle() {
    return [...this.deck].sort(() => Math.random() - 0.5);
  }
}

export default Deck;
