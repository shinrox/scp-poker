import { describe, it, expect } from 'vitest';
import {
  computeHandChips,
  computePayout,
  resolveScoringCards,
  buildRoundScores,
  buildRoundReset,
} from '../../src/core/ScoringEngine.js';
import { HandRanking } from '../../src/core/state/index.js';

// Helper: build a minimal hand card
const card = (label, suit, chips = 5, selected = true) => ({
  id: `${label}${suit}`,
  label,
  suit,
  chips,
  selected,
  value: `${label}${suit}`,
  scoring: false,
});

describe('computeHandChips', () => {
  it('sums chips of scoring cards only', () => {
    const hand = [
      { ...card('A', 'h', 11), scoring: true },
      { ...card('K', 'h', 10), scoring: true },
      { ...card('2', 'd', 2), scoring: false },
    ];
    expect(computeHandChips(hand)).toBe(21);
  });

  it('returns 0 when no scoring cards', () => {
    const hand = [card('A', 'h', 11), card('K', 'h', 10)].map(c => ({
      ...c,
      scoring: false,
    }));
    expect(computeHandChips(hand)).toBe(0);
  });
});

describe('computePayout', () => {
  it('(chips + base) * multiplier', () => {
    expect(computePayout(10, { score: 5, multiplier: 3 })).toBe(45);
  });

  it('zero chips still multiplies base', () => {
    expect(computePayout(0, { score: 20, multiplier: 2 })).toBe(40);
  });
});

describe('resolveScoringCards', () => {
  it('marks only the high card for HIGH_CARD rank', () => {
    // pokersolver-style evaluated: values sparse array with highest card first
    const hand = [
      card('A', 'h', 11),
      card('K', 'd', 10),
      card('Q', 's', 10),
      card('J', 'c', 10),
      card('9', 'h', 9),
    ];

    const evaluated = {
      rank: HandRanking.HIGH_CARD,
      values: [[{ suit: 'h', value: 'A' }], null, null, null, null],
    };

    const result = resolveScoringCards(hand, evaluated);
    const scoring = result.filter(c => c.scoring).map(c => c.label);
    expect(scoring).toEqual(['A']);
  });

  it('marks both paired cards for ONE_PAIR', () => {
    const hand = [
      card('K', 'h', 10),
      card('K', 'd', 10),
      card('Q', 's', 10),
      card('J', 'c', 10),
      card('9', 'h', 9),
    ];

    const evaluated = {
      rank: HandRanking.ONE_PAIR,
      values: [
        null,
        [
          { suit: 'h', value: 'K' },
          { suit: 'd', value: 'K' },
        ],
        null,
        null,
        null,
      ],
    };

    const result = resolveScoringCards(hand, evaluated);
    const scoring = result.filter(c => c.scoring).map(c => c.label);
    expect(scoring.sort()).toEqual(['K', 'K'].sort());
  });

  it('returns no scoring cards for unknown rank', () => {
    const hand = [card('A', 'h', 11)];
    const result = resolveScoringCards(hand, { rank: 999, values: [] });
    expect(result.every(c => !c.scoring)).toBe(true);
  });
});

describe('buildRoundScores', () => {
  it('includes base chip reward', () => {
    const { roundScores, totalPayout } = buildRoundScores(
      { targetScore: 100, chips: 5, maxHands: 3 },
      { handsPlayed: 2, discards: 1 },
    );
    expect(roundScores[0]).toMatchObject({
      id: 'round-bonus',
      params: { targetScore: 100 },
    });
    expect(roundScores[0].chips).toBe(5);
    expect(roundScores[1]).toMatchObject({
      id: 'hands-left',
      params: { handsLeft: 1 },
    });
    expect(roundScores[1].chips).toBe(1); // 1 hand left
    expect(totalPayout).toBe(6);
  });

  it('adds no-discard bonus when discards === 0', () => {
    const { roundScores, totalPayout } = buildRoundScores(
      { targetScore: 100, chips: 5, maxHands: 3 },
      { handsPlayed: 1, discards: 0 },
    );
    expect(roundScores[2]).toEqual({
      id: 'no-discard',
      chips: 2,
      params: {},
    });
    expect(totalPayout).toBe(5 + 2 + 2); // chips + hands_left + no_discard
  });

  it('no no-discard bonus when discards used', () => {
    const { roundScores } = buildRoundScores(
      { targetScore: 100, chips: 3, maxHands: 2 },
      { handsPlayed: 2, discards: 1 },
    );
    expect(roundScores).toHaveLength(2);
  });
});

describe('buildRoundReset', () => {
  it('returns correct reset shape', () => {
    const { playerReset, tableReset, gameReset } = buildRoundReset();
    expect(playerReset).toEqual({
      handsPlayed: 0,
      roundScore: 0,
      discards: 0,
    });
    expect(tableReset).toEqual({ hand: [] });
    expect(gameReset).toEqual({ totalPayout: 0, roundScores: [] });
  });
});
