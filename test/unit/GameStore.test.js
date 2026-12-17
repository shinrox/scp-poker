import { describe, it, expect } from 'vitest';
import Game from '../../src/core/GameStore.js';
import { SuitJoker } from '../../src/core/jokers/suit.js';
import { GamePhase } from '../../src/core/state/index.js';

/** Starts a fresh game and advances it to the HOLDING phase (7 cards dealt). */
function startHolding() {
  const store = new Game();
  store.startGame();
  store.commit(); // dealing -> holding
  return store;
}

/** Tries to select the first `count` cards of the current hand. */
function selectCards(store, count) {
  store.table.hand
    .slice(0, count)
    .forEach(card => store.toggleHoldCard({ id: card.id, selected: true }));
}

const buy = (store, item) =>
  store.handleBuy({ detail: { type: 'jokers', uuid: item.uuid } });

const sell = (store, item) =>
  store.handleSell({ detail: { type: 'jokers', uuid: item.uuid } });

describe('GameStore shop', () => {
  it('sells a joker for its sell price, not the full price', () => {
    const store = startHolding();
    const joker = new SuitJoker({ suit: 'h' }); // base price 5
    store.game.jokers = [joker];
    store.player.chips = 10;

    buy(store, joker);
    expect(store.player.chips).toBe(5);
    expect(store.player.jokers).toHaveLength(1);

    sell(store, joker);
    expect(store.player.chips).toBe(8); // 5 + floor(5 * 0.75)
    expect(store.player.jokers).toHaveLength(0);
  });

  it('refunds exactly the price shown while the joker is owned', () => {
    const store = startHolding();
    const joker = new SuitJoker({ suit: 's' });
    store.game.jokers = [joker];
    store.player.chips = 10;

    buy(store, joker);
    const shownPrice = joker.price;
    const chipsBefore = store.player.chips;

    sell(store, joker);
    expect(store.player.chips - chipsBefore).toBe(shownPrice);
  });

  it('does not let an item already marked sold be bought again', () => {
    const store = startHolding();
    const joker = new SuitJoker({ suit: 'd' });
    joker.onBuy(); // flags the item as sold, as a completed purchase would
    store.game.jokers = [joker];
    store.player.chips = 10;

    buy(store, joker);

    expect(store.player.chips).toBe(10);
    expect(store.player.jokers).toHaveLength(0);
  });
});

describe('GameStore card selection', () => {
  it('caps the selection at maxPlayingHand', () => {
    const store = startHolding();
    store.game.maxPlayingHand = 2;

    selectCards(store, 4);

    expect(store.table.hand.filter(card => card.selected)).toHaveLength(2);
    expect(store.table.selectedCards).toBe(2);
  });

  it('keeps selectedCards in sync when a card is toggled twice', () => {
    const store = startHolding();
    const [first] = store.table.hand;

    store.toggleHoldCard({ id: first.id, selected: true });
    store.toggleHoldCard({ id: first.id, selected: true });
    expect(store.table.selectedCards).toBe(1);

    store.toggleHoldCard({ id: first.id, selected: false });
    expect(store.table.selectedCards).toBe(0);
  });
});

describe('GameStore playCards', () => {
  it('ignores a play with nothing selected', () => {
    const store = startHolding();

    expect(() => store.playCards()).not.toThrow();
    expect(store.player.handsPlayed).toBe(0);
    expect(store.game.phase).toBe(GamePhase.HOLDING);
  });

  it('ignores a play with more cards than maxPlayingHand', () => {
    const store = startHolding();
    selectCards(store, 3);
    store.game.maxPlayingHand = 2;

    store.playCards();

    expect(store.player.handsPlayed).toBe(0);
    expect(store.game.phase).toBe(GamePhase.HOLDING);
  });

  it('counts the hand once the play starts', () => {
    const store = startHolding();
    selectCards(store, 2);

    store.playCards();

    expect(store.player.handsPlayed).toBe(1);
    expect(store.game.phase).toBe(GamePhase.PLAYING);
  });
});
