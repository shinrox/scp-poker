import Pokersolver from 'pokersolver';
import Deck from './Deck.js';

class Croupier {
  _deck = [];

  _lastIndex = 0;

  _graveyard = [];

  _hand = [];

  maxHandSize = 7;

  constructor() {
    this.resetDeck();
  }

  getDeck() {
    return this._deck.getDeck();
  }

  getGraveyard() {
    return this._graveyard;
  }

  getPlayerHand() {
    return this._hand;
  }

  getCardById(cardId) {
    return this._hand.find(item => item.id === cardId);
  }

  getCardByCode(code) {
    return this._deck.getCardByCode(code);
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

  shuffle() {
    this._deck.shuffle(this._deck);
    return this.getDeck();
  }

  resetDeck() {
    this._deck = new Deck();

    // this._deck = deck.createDeck();
    this._deck.shuffle();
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

    const handScore = handPlayed.reduce((acc, card) => {
      const result = acc + card.points;
      return result;
    }, 0);

    return {
      ...evaluated,
      handScore,
      handPlayed,
    };
  }

  dealCards(count) {
    const cards = this._deck.dealCards(count);

    this._hand = cards;
    console.log(cards);

    return cards;
  }

  discard(cards) {
    const { trash, keep } = cards.reduce(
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

    console.log({ keep: [...keep], trash: [...trash] });
    this._hand = [...keep, ...this.dealCards(this.maxHandSize - keep.length)];
  }

  handleDiscard() {
    this.discard(this._hand);
  }

  play() {
    const score = this.evaluateHand();

    return score;
  }
}

export default Croupier;

const croupier = new Croupier();

croupier.dealCards(7);

console.log(
  croupier.setSelectedCard(croupier.getPlayerHand()[0].id, true),
  croupier.setSelectedCard(croupier.getPlayerHand()[1].id, true),
  croupier.setSelectedCard(croupier.getPlayerHand()[2].id, true),
  croupier.setSelectedCard(croupier.getPlayerHand()[3].id, true),
  croupier.setSelectedCard(croupier.getPlayerHand()[4].id, true),
  croupier.setSelectedCard(croupier.getPlayerHand()[5].id, true),
  croupier.setSelectedCard(croupier.getPlayerHand()[6].id, true),
  croupier.evaluateHand(),
);
