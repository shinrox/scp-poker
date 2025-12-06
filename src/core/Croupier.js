import Deck from './Deck.js';
import Hand from './Hand.js';

class Croupier {
  deck = [];

  deckIndex = 0;

  playerHand = [];

  _hand;

  _deck;

  INITIAL_CARDS_START = 7;

  constructor() {
    const deck = new Deck();
    this._deck = deck;

    this.deck = deck.shuffle();

    const hand = new Hand();
    this._hand = hand;

    this.playerHand = hand.giveHand(this.deck, {
      start: 0,
      end: this.INITIAL_CARDS_START,
    });

    this.deckIndex = this.playerHand.length - 1;
  }

  _handStatusHandler(discardedHand = []) {
    const currentPlayerHand = this.playerHand.filter(
      card => !discardedHand.includes(card),
    );

    const numberOfNewCards =
      this.INITIAL_CARDS_START - currentPlayerHand.length;

    if (this.deckIndex + numberOfNewCards + 1 > this.deck.length - 1) {
      // handle event
    }

    const newPlayerCards = this._hand.giveHand(this.deck, {
      start: this.deckIndex + 1,
      end: this.deckIndex + numberOfNewCards + 1,
    });

    this.playerHand = [...currentPlayerHand, ...newPlayerCards];

    this.deckIndex = this.deckIndex + numberOfNewCards + 1;
  }

  evaluateHand(playedHand) {
    const evaluatedHand = this._hand.checkHand(playedHand);

    return evaluatedHand;
  }

  getPlayerHand() {
    return this.playerHand;
  }
}

export default Croupier;

const croupier = new Croupier();

console.log(croupier.evaluateHand(['Ac', 'Ah']));
