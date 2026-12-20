import { describe, it, expect } from 'vitest';
import Croupier, { mapSolverRank } from '../../src/core/Croupier.js';
import { HandRanking } from '../../src/core/state/index.js';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

let _id = 0;
/** Build a card with the minimal shape Croupier.evaluateHand() needs. */
function card(label, suit, order) {
  return {
    id: `${label}${suit}-${_id++}`,
    label,
    suit,
    value: `${label}${suit}`, // pokersolver code, e.g. "Ah"
    order, // 0=2 … 12=A
    selected: true,
  };
}

// Fixed order values for each label (Deck.js is 0-indexed from 2).
const ORDER = {
  2: 0,
  3: 1,
  4: 2,
  5: 3,
  6: 4,
  7: 5,
  8: 6,
  9: 7,
  T: 8,
  J: 9,
  Q: 10,
  K: 11,
  A: 12,
};
const c = (label, suit) => card(String(label), suit, ORDER[label]);

function croupierWith(cards) {
  const cr = new Croupier(7);
  cr._hand = cards;
  return cr;
}

function rank(cards) {
  return croupierWith(cards).evaluateHand().rank;
}

// ---------------------------------------------------------------------------
// No selection → handScore 0
// ---------------------------------------------------------------------------

describe('Croupier evaluateHand – no selection', () => {
  it('returns handScore 0 when no cards are selected', () => {
    const cr = new Croupier(7);
    cr._hand = [
      { ...c('A', 'h'), selected: false },
      { ...c('K', 'h'), selected: false },
    ];
    const result = cr.evaluateHand();
    expect(result.handScore).toBe(0);
    expect(result.handPlayed).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// Standard 5-card hands
// ---------------------------------------------------------------------------

describe('Croupier evaluateHand – standard hands (≤5 cards)', () => {
  it('High Card', () => {
    expect(
      rank([c('2', 'h'), c('4', 'd'), c('7', 's'), c('9', 'c'), c('J', 'h')]),
    ).toBe(HandRanking.HIGH_CARD);
  });

  it('One Pair', () => {
    expect(
      rank([c('A', 'h'), c('A', 'd'), c('3', 's'), c('7', 'c'), c('T', 'h')]),
    ).toBe(HandRanking.ONE_PAIR);
  });

  it('Two Pair', () => {
    expect(
      rank([c('K', 'h'), c('K', 'd'), c('Q', 's'), c('Q', 'c'), c('2', 'h')]),
    ).toBe(HandRanking.TWO_PAIR);
  });

  it('Three of a Kind', () => {
    expect(
      rank([c('7', 'h'), c('7', 'd'), c('7', 's'), c('2', 'c'), c('9', 'h')]),
    ).toBe(HandRanking.THREE_OF_A_KIND);
  });

  it('Straight (5-9)', () => {
    expect(
      rank([c('5', 'h'), c('6', 'd'), c('7', 's'), c('8', 'c'), c('9', 'h')]),
    ).toBe(HandRanking.STRAIGHT);
  });

  it('Wheel Straight (A-2-3-4-5)', () => {
    expect(
      rank([c('A', 'h'), c('2', 'd'), c('3', 's'), c('4', 'c'), c('5', 'h')]),
    ).toBe(HandRanking.STRAIGHT);
  });

  it('Flush', () => {
    expect(
      rank([c('2', 'h'), c('5', 'h'), c('7', 'h'), c('9', 'h'), c('J', 'h')]),
    ).toBe(HandRanking.FLUSH);
  });

  it('Full House', () => {
    expect(
      rank([c('K', 'h'), c('K', 'd'), c('K', 's'), c('3', 'c'), c('3', 'h')]),
    ).toBe(HandRanking.FULL_HOUSE);
  });

  it('Four of a Kind', () => {
    expect(
      rank([c('A', 'h'), c('A', 'd'), c('A', 's'), c('A', 'c'), c('2', 'h')]),
    ).toBe(HandRanking.FOUR_OF_A_KIND);
  });

  it('Straight Flush (5-9 hearts)', () => {
    expect(
      rank([c('5', 'h'), c('6', 'h'), c('7', 'h'), c('8', 'h'), c('9', 'h')]),
    ).toBe(HandRanking.STRAIGHT_FLUSH);
  });

  it('Royal Flush', () => {
    expect(
      rank([c('T', 'h'), c('J', 'h'), c('Q', 'h'), c('K', 'h'), c('A', 'h')]),
    ).toBe(HandRanking.ROYAL_FLUSH);
  });
});

// ---------------------------------------------------------------------------
// Pai Gow extended hands (6–7 cards)
// ---------------------------------------------------------------------------

describe('Croupier evaluateHand – Pai Gow extended hands (6–7 cards)', () => {
  it('throws when the Pai Gow solver returns an unknown rank', () => {
    expect(() => mapSolverRank({ descr: 'Unknown', rank: 99 }, true)).toThrow(
      'Unknown Pai Gow solver rank: 99',
    );
  });

  it('Three Pair (6 cards)', () => {
    expect(
      rank([
        c('A', 'h'),
        c('A', 'd'),
        c('K', 'h'),
        c('K', 'd'),
        c('Q', 'h'),
        c('Q', 'd'),
      ]),
    ).toBe(HandRanking.THREE_PAIR);
  });

  it('Three of a Kind + Two Pair (7 cards)', () => {
    expect(
      rank([
        c('9', 'h'),
        c('9', 'd'),
        c('9', 's'),
        c('K', 'h'),
        c('K', 'd'),
        c('Q', 'h'),
        c('Q', 'd'),
      ]),
    ).toBe(HandRanking.THREE_OF_A_KIND_TWO_PAIR);
  });

  it('Two Three of a Kind (6 cards)', () => {
    expect(
      rank([
        c('8', 'h'),
        c('8', 'd'),
        c('8', 's'),
        c('3', 'h'),
        c('3', 'd'),
        c('3', 's'),
      ]),
    ).toBe(HandRanking.TWO_THREE_OF_A_KIND);
  });

  it('Four of a Kind + Pair (6 cards)', () => {
    expect(
      rank([
        c('J', 'h'),
        c('J', 'd'),
        c('J', 's'),
        c('J', 'c'),
        c('2', 'h'),
        c('2', 'd'),
      ]),
    ).toBe(HandRanking.FOUR_OF_A_KIND_PAIR);
  });

  it('7-card straight maps to STRAIGHT', () => {
    expect(
      rank([
        c('3', 'h'),
        c('4', 'd'),
        c('5', 's'),
        c('6', 'c'),
        c('7', 'h'),
        c('8', 'd'),
        c('9', 's'),
      ]),
    ).toBe(HandRanking.STRAIGHT);
  });

  it('7-card flush maps to FLUSH', () => {
    expect(
      rank([
        c('2', 'h'),
        c('4', 'h'),
        c('6', 'h'),
        c('8', 'h'),
        c('T', 'h'),
        c('Q', 'h'),
        c('K', 'h'),
      ]),
    ).toBe(HandRanking.FLUSH);
  });

  it.each([
    [
      'Full House (6 cards)',
      [
        c('K', 'h'),
        c('K', 'd'),
        c('K', 's'),
        c('3', 'c'),
        c('3', 'h'),
        c('2', 'd'),
      ],
      HandRanking.FULL_HOUSE,
    ],
    [
      'Full House (7 cards)',
      [
        c('K', 'h'),
        c('K', 'd'),
        c('K', 's'),
        c('3', 'c'),
        c('3', 'h'),
        c('2', 'd'),
        c('4', 'c'),
      ],
      HandRanking.FULL_HOUSE,
    ],
    [
      'Straight Flush (6 cards)',
      [
        c('5', 'h'),
        c('6', 'h'),
        c('7', 'h'),
        c('8', 'h'),
        c('9', 'h'),
        c('K', 'd'),
      ],
      HandRanking.STRAIGHT_FLUSH,
    ],
    [
      'Straight Flush (7 cards)',
      [
        c('5', 'h'),
        c('6', 'h'),
        c('7', 'h'),
        c('8', 'h'),
        c('9', 'h'),
        c('2', 'd'),
        c('A', 'c'),
      ],
      HandRanking.STRAIGHT_FLUSH,
    ],
    [
      'Royal Flush (6 cards)',
      [
        c('T', 'h'),
        c('J', 'h'),
        c('Q', 'h'),
        c('K', 'h'),
        c('A', 'h'),
        c('2', 'd'),
      ],
      HandRanking.ROYAL_FLUSH,
    ],
    [
      'Royal Flush (7 cards)',
      [
        c('T', 'h'),
        c('J', 'h'),
        c('Q', 'h'),
        c('K', 'h'),
        c('A', 'h'),
        c('2', 'd'),
        c('3', 'c'),
      ],
      HandRanking.ROYAL_FLUSH,
    ],
  ])('%s', (_name, cards, expectedRank) => {
    expect(rank(cards)).toBe(expectedRank);
  });
});
