import { describe, it, expect } from 'vitest';
import Game from '../../src/core/GameStore.js';
import { SuitJoker } from '../../src/core/jokers/suit.js';

/** Starts a fresh game and advances it to the HOLDING phase (7 cards dealt). */
function startHolding() {
  const store = new Game();
  store.startGame();
  store.commit(); // dealing -> holding
  return store;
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
});
