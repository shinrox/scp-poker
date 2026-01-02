import Pokersolver from 'pokersolver';
import Deck from './Deck.js';

const sortFn = {
  rank: (a, b) => b.order - a.order || a.suit.localeCompare(b.suit),
  suit: (a, b) => a.suit.localeCompare(b.suit) || b.order - a.order,
};
class Croupier {
  _deck;

  _graveyard = [];

  _hand = [];

  _maxHandSize = 7;

  _sortBy = 'rank';

  constructor(maxHandSize) {
    this._maxHandSize = maxHandSize;
    this._deck = new Deck();
    this.shuffle();
  }

  getDeck() {
    return this._deck.getDeck();
  }

  getMappedCards() {
    return this._deck.getMappedCards();
  }

  getGraveyard() {
    return this._graveyard;
  }

  getHand() {
    return this._hand;
  }

  getCardByCode(code) {
    return this._deck.getCardByCode(code);
  }

  getSelectedCards() {
    return this._hand.filter(item => item.selected);
  }

  setSelectedCard(cardId, selected) {
    this._hand = this._hand.map(card => {
      if (card.id === cardId) {
        return {
          ...card,
          selected,
        };
      }

      return card;
    });
  }

  setDealtCards() {
    this._hand = this._hand.map(card => ({
      ...card,
      dealing: false,
    }));
  }

  setMaxHandSize(handSize) {
    this._maxHandSize = handSize;
  }

  setSortBy(sortBy) {
    this._sortBy = sortBy;
  }

  shuffle() {
    this._deck.shuffle();
    return this.getDeck();
  }

  resetDeck() {
    this._deck.reset();
    this._graveyard = [];
    this._hand = [];
    return this.shuffle();
  }

  evaluateHand() {
    const handPlayed = this._hand.filter(item => item.selected);

    if (handPlayed.length === 0) {
      return {
        handScore: 0,
        handPlayed,
      };
    }

    const cards = handPlayed.map(card => card.value);
    const evaluated = Pokersolver.Hand.solve(cards);

    return {
      ...evaluated,
      rank: evaluated.rank - 1,
      handPlayed,
    };
  }

  dealCards() {
    const cards = this._deck.dealCards(this._maxHandSize - this._hand.length);

    this._hand = [...this._hand, ...cards];

    return this.sortHand();
  }

  sortHand() {
    return this._hand.sort(sortFn[this._sortBy]);
  }

  handleDiscard() {
    const { trash, keep } = this._hand.reduce(
      (acc, card) => {
        if (card.selected) {
          acc.trash.push(card);
          return acc;
        }

        acc.keep.push(card);
        return acc;
      },
      {
        trash: [],
        keep: [],
      },
    );

    this._graveyard = [...this._graveyard, ...trash];

    this._deck.updateGraveyard(trash);

    this._hand = keep;
  }

  increaseCardChips(value) {
    this._deck.increaseCardChips(this.getSelectedCards(), value);
  }
}

export default Croupier;
