import { describe, it, expect, beforeEach } from 'vitest';
import Deck from '../../src/core/Deck.js';

describe('Deck', () => {
  let deck;

  beforeEach(() => {
    deck = new Deck();
  });

  it('creates 52 cards', () => {
    expect(deck.getDeck()).toHaveLength(52);
  });

  it('contains all 4 suits', () => {
    const suits = [...new Set(deck.getDeck().map(c => c.suit))];
    expect(suits.sort()).toEqual(['c', 'd', 'h', 's']);
  });

  it('each suit has 13 cards', () => {
    const bySuit = deck.getDeck().reduce((acc, c) => {
      acc[c.suit] = (acc[c.suit] || 0) + 1;
      return acc;
    }, {});
    Object.values(bySuit).forEach(count => expect(count).toBe(13));
  });

  it('every card has a unique id', () => {
    const ids = deck.getDeck().map(c => c.id);
    expect(new Set(ids).size).toBe(52);
  });

  it('dealCards removes cards from deck', () => {
    const before = deck.getDeck().length;
    const dealt = deck.dealCards(5);
    expect(dealt).toHaveLength(5);
    expect(deck.getDeck()).toHaveLength(before - 5);
  });

  it('dealCards marks cards as dealing', () => {
    const dealt = deck.dealCards(3);
    dealt.forEach(c => expect(c.dealing).toBe(true));
  });

  it('dealCards returns all remaining if count exceeds deck', () => {
    const small = new Deck();
    // deal all but 2
    small.dealCards(50);
    const last = small.dealCards(10);
    expect(last).toHaveLength(2);
  });

  it('reset restores 52 cards', () => {
    deck.dealCards(10);
    deck.reset();
    expect(deck.getDeck()).toHaveLength(52);
  });

  it('updateGraveyard marks cards', () => {
    const card = deck.getDeck()[0];
    deck.updateGraveyard([card]);
    const mapped = deck.getMappedCards()[card.suit][card.label];
    expect(mapped.graveyard).toBe(true);
    expect(mapped.selected).toBe(false);
  });

  it('increaseCardChips adds chips and lvl', () => {
    const card = deck.getDeck()[0];
    const before = deck.getMappedCards()[card.suit][card.label].chips;
    deck.increaseCardChips([card], 5);
    const after = deck.getMappedCards()[card.suit][card.label];
    expect(after.chips).toBe(before + 5);
    expect(after.lvl).toBe(2);
  });
});

describe('Deck shuffle', () => {
  it('keeps all 52 cards with the same ids after shuffle', () => {
    const deck = new Deck();
    const idsBefore = deck
      .getDeck()
      .map(c => c.id)
      .sort();
    deck.shuffle();
    const idsAfter = deck
      .getDeck()
      .map(c => c.id)
      .sort();
    expect(idsAfter).toEqual(idsBefore);
  });

  it('two decks shuffled with the same rng end up in the same order', () => {
    // rng that always returns 0 → Fisher-Yates swaps each position with index 0
    const zeroRng = () => 0;
    const a = new Deck();
    const b = new Deck();
    a.shuffle(zeroRng);
    b.shuffle(zeroRng);
    expect(a.getDeck().map(c => c.value)).toEqual(
      b.getDeck().map(c => c.value),
    );
  });
});

describe('Deck dealCards', () => {
  it('dealCards(7) returns 7 cards with dealing:true and leaves 45', () => {
    const deck = new Deck();
    deck.shuffle();
    const dealt = deck.dealCards(7);
    expect(dealt).toHaveLength(7);
    dealt.forEach(c => expect(c.dealing).toBe(true));
    expect(deck.getDeck()).toHaveLength(45);
  });

  it('dealCards(10) with 3 cards left returns exactly 3 cards with dealing:true', () => {
    const deck = new Deck();
    deck.dealCards(49); // leave 3
    const dealt = deck.dealCards(10);
    expect(dealt).toHaveLength(3);
    dealt.forEach(c => expect(c.dealing).toBe(true));
  });

  it('dealCards(5) on an empty deck returns []', () => {
    const deck = new Deck();
    deck.dealCards(52); // empty it
    expect(deck.dealCards(5)).toEqual([]);
  });
});
