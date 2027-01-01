/* eslint-disable import/no-extraneous-dependencies, no-param-reassign */
import { describe, it, expect } from 'vitest';
import GameStore from '../../src/core/GameStore.js';
import { GamePhase } from '../../src/core/state/index.js';

function fixedCard(label, suit, order) {
  const chips = order < 8 ? order + 2 : 10;
  return {
    id: `${label}${suit}`,
    label,
    value: `${label}${suit}`,
    suit,
    order,
    chips,
    selected: true,
    scoring: false,
  };
}

function playFixedHand(store) {
  const hand = [fixedCard('2', 'c', 0), fixedCard('5', 'd', 3)];
  store._gameCroupier._hand = hand;
  store.table.hand = hand;
  store.table.selectedCards = hand.length;
  store.tableController.evaluateHand();
  store.playCards();
  store.commit();
  store.commit();
}

describe('Game round flow', () => {
  it('wins a round, enters the shop, and starts the next round', () => {
    const store = new GameStore({ rng: () => 0 });
    store.startGame();
    store.commit();
    store.game.targetScore = 1;

    playFixedHand(store);
    store.commitScoring();

    expect(store.game.phase).toBe(GamePhase.SHOPPING);
    store.startNextRound();
    expect(store.game.round).toBe(2);
    expect(store.game.phase).toBe(GamePhase.DEALING);
  });

  it('clears prior round scores when the player loses the next round', () => {
    const store = new GameStore({ rng: () => 0 });
    store.startGame();
    store.commit();
    store.game.targetScore = 1;

    playFixedHand(store);
    store.commitScoring();
    expect(store.game.roundScores.length).toBeGreaterThan(0);

    store.startNextRound();
    expect(store.game.round).toBe(2);
    expect(store.game.roundScores).toEqual([]);
    store.commit();
    store.game.targetScore = Number.MAX_SAFE_INTEGER;
    store.game.maxHands = 1;

    playFixedHand(store);
    store.commitScoring();

    expect(store.game.phase).toBe(GamePhase.GAME_OVER);
    expect(store.game.roundScores).toEqual([]);
  });
});
