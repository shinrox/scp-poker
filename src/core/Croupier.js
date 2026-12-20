import Pokersolver from 'pokersolver';
import Deck from './Deck.js';

const { Hand, Game: PokerGame } = Pokersolver;

// Standard 5-card game (used when ≤5 cards are played)
const STANDARD_GAME = new PokerGame('standard');

// Full 7-card Pai Gow game (used when 6 or 7 cards are played)
// Unlocks Three Pair, Three of a Kind + Two Pair, Two Three of a Kind,
// and Four of a Kind + Pair or Better.
const PAI_GOW_GAME = new PokerGame('paigowpokerfull');

/**
 * Maps a pokersolver result to our internal HandRanking value.
 *
 * Standard game (≤5 cards) solver ranks are 1-based; we subtract 1.
 * Royal Flush is handled via descr before any offset.
 *
 * Pai Gow game (6–7 cards) uses a different rank scale:
 *   1→0  High Card
 *   2→1  One Pair
 *   3→2  Two Pair
 *   4→10 Three Pair          (extended hand)
 *   5→3  Three of a Kind
 *   6→6  Full House
 *   7→11 Three of a Kind + Two Pair  (extended)
 *   8→12 Two Three of a Kind         (extended)
 *   10→4 Straight
 *   11→5 Flush
 *   12→8 Straight Flush (Royal handled above → 9)
 *   13→13 Four of a Kind + Pair or Better (extended)
 */
const PAI_GOW_RANK_MAP = {
  1: 0,
  2: 1,
  3: 2,
  4: 10,
  5: 3,
  6: 6,
  7: 11,
  8: 12,
  10: 4,
  11: 5,
  12: 8,
  13: 13,
};

export function mapSolverRank(evaluated, isPaiGow) {
  if (evaluated.descr === 'Royal Flush') return 9;
  if (isPaiGow) {
    const mapped = PAI_GOW_RANK_MAP[evaluated.rank];
    if (mapped === undefined) {
      throw new Error(`Unknown Pai Gow solver rank: ${evaluated.rank}`);
    }
    return mapped;
  }
  return evaluated.rank - 1;
}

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

  constructor(maxHandSize, rng = Math.random) {
    this._maxHandSize = maxHandSize;
    this._rng = rng;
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

  shuffle(rng = this._rng) {
    this._deck.shuffle(rng);
    return this.getDeck();
  }

  resetDeck() {
    this._deck.reset();
    this._graveyard = [];
    this._hand = [];
    this._sortBy = 'rank';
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

    const cardCodes = handPlayed.map(card => card.value);

    // Use the Pai Gow 7-card ruleset when 6 or 7 cards are played so that
    // extended hands (Three Pair, Two Trips, Four of a Kind + Pair) are
    // recognised. Standard 5-card rules apply otherwise.
    const isPaiGow = handPlayed.length >= 6;
    const game = isPaiGow ? PAI_GOW_GAME : STANDARD_GAME;
    const evaluated = Hand.solve(cardCodes, game);

    // Pai Gow solver rank map → our HandRanking values:
    //   solver 1→0, 2→1, 3→2, 4→10(ThreePair), 5→3, 6→6,
    //   7→11(TripsOverPair), 8→12(TwoTrips), 10→4, 11→5, 12→8, 13→13
    // Royal Flush: solver descr 'Royal Flush' → 9 regardless of game mode
    const rank = mapSolverRank(evaluated, isPaiGow);

    return {
      ...evaluated,
      rank,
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

  increaseCardChips(validCards, value) {
    this._deck.increaseCardChips(validCards, value);
  }
}

export default Croupier;
