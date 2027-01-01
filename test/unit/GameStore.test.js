import { describe, it, expect, beforeEach } from 'vitest';
import { Game } from '../../src/core/GameStore.js';
import { SuitJoker } from '../../src/core/jokers/suit.js';
import { ChipsJoker } from '../../src/core/jokers/chips.js';
import { CashJoker } from '../../src/core/jokers/cash.js';
import { MaxHandUpgrade } from '../../src/core/vouchers/max-hand-upgrade.js';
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
  it('accepts the modifier-style detail payload when selling', () => {
    const store = startHolding();
    const joker = new SuitJoker({ suit: 'h' });
    store.player.jokers = [joker];
    store.player.chips = 10;

    store.handleSell({
      detail: { type: 'jokers', uuid: joker.uuid },
    });

    expect(store.player.jokers).toHaveLength(0);
  });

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

describe('GameStore hand results', () => {
  it('does not award round scores after game over', () => {
    const store = new Game();
    store.game.phase = GamePhase.SCORING;
    store.game.maxHands = 2;
    store.game.targetScore = 100;
    store.player.roundScore = 0;
    store.player.handsPlayed = 2;
    store.player.chips = 7;

    store.commitScoring();

    expect(store.game.phase).toBe(GamePhase.GAME_OVER);
    expect(store.game.roundScores).toEqual([]);
    expect(store.player.chips).toBe(7);
  });

  it('does not record stats until jokers have scored', () => {
    const store = startHolding();
    selectCards(store, 2);

    store.playCards();

    expect(store.score.totalWins).toBe(0);
    expect(store.game.gameHistory).toHaveLength(0);
  });

  it('records the final payout when no jokers are equipped', () => {
    const store = startHolding();
    selectCards(store, 2);
    store.playCards();

    store.commit(); // playing -> evaluating
    store.commit(); // evaluating -> scoring (no jokers)

    expect(store.game.phase).toBe(GamePhase.SCORING);
    expect(store.score.totalWins).toBe(1);
    expect(store.score.highestWin).toBe(store.game.lastPayout);
    expect(store.game.gameHistory).toHaveLength(1);
    expect(store.game.gameHistory[0].payout).toBe(store.game.lastPayout);
  });

  it('includes joker bonuses in winnings, highestWin and history', () => {
    const store = startHolding();
    store.player.jokers = [
      {
        onEvaluated: game => ({
          action: 'update',
          base: 'table',
          data: { currentMult: game.table.currentMult + 10 },
        }),
      },
    ];
    selectCards(store, 2);
    store.playCards();

    const { currentChips, currentMult } = store.table; // before jokers
    const expected = currentChips * (currentMult + 10);

    store.commit(); // playing -> evaluating (joker adds +10 mult)
    store.commit(); // evaluating -> joking
    store.commit(); // joking -> scoring

    expect(store.game.phase).toBe(GamePhase.SCORING);
    expect(store.game.lastPayout).toBe(expected);
    expect(store.player.winnings).toBe(expected);
    expect(store.score.highestWin).toBe(expected);
    expect(store.game.gameHistory).toHaveLength(1);
    expect(store.game.gameHistory[0].payout).toBe(expected);
  });
});

// ---------------------------------------------------------------------------
// localStorage persistence
// ---------------------------------------------------------------------------

describe('GameStore persistence', () => {
  let store;
  let fakeStorage;

  beforeEach(() => {
    fakeStorage = {};
    globalThis.localStorage = {
      getItem: key =>
        Object.hasOwn(fakeStorage, key) ? fakeStorage[key] : null,
      setItem: (key, value) => {
        fakeStorage[key] = value;
      },
      removeItem: key => {
        delete fakeStorage[key];
      },
    };
    store = new Game();
  });

  it('loadFromLocalStorage with invalid JSON does not throw and leaves chips unchanged', () => {
    fakeStorage.pokerGameState = 'NOT_VALID_JSON{{{';
    store.player.chips = 42;

    expect(() => store.loadFromLocalStorage()).not.toThrow();
    expect(store.player.chips).toBe(42);
  });

  it('loadFromLocalStorage with valid data restores chips and round', () => {
    const saveData = {
      player: { chips: 99 },
      game: { round: 5 },
      score: {},
      ui: {},
    };
    fakeStorage.pokerGameState = JSON.stringify(saveData);

    store.loadFromLocalStorage();

    expect(store.player.chips).toBe(99);
    expect(store.game.round).toBe(5);
  });

  it('ignores unknown keys in saved player data', () => {
    fakeStorage.pokerGameState = JSON.stringify({
      player: { chips: 99, name: 'Unexpected', unknown: true },
      game: { round: 5 },
      score: {},
      ui: {},
    });

    store.loadFromLocalStorage();

    expect(store.player.chips).toBe(99);
    expect(store.player.name).toBe('Player');
    expect(store.player.unknown).toBeUndefined();
  });

  it('saveToLocalStorage writes the pokerGameState key', () => {
    store.player.chips = 77;
    store.score.highestWin = 55;
    store.saveToLocalStorage();

    expect(Object.hasOwn(fakeStorage, 'pokerGameState')).toBe(true);
    const parsed = JSON.parse(fakeStorage.pokerGameState);
    expect(parsed.player.chips).toBe(77);
    expect(parsed.score.highestWin).toBe(55);
  });

  it('round trips version 2 with jokers and a voucher', () => {
    store.player.chips = 123;
    store.player.jokers = [new ChipsJoker(), new CashJoker()];
    store.player.vouchers = [new MaxHandUpgrade()];
    store.game.round = 5;
    store.game.maxHands = 4;
    store.game.maxDiscards = 4;
    store.game.maxHandSize = 8;
    store.game.maxPlayingHand = 6;
    store.score.highestWin = 321;
    store.saveToLocalStorage();

    const loaded = new Game();
    loaded.loadFromLocalStorage();

    expect(loaded.player.chips).toBe(123);
    expect(loaded.player.jokers.map(joker => joker.id).sort()).toEqual([
      'chips',
      'trash-bank',
    ]);
    expect(loaded.player.vouchers.map(voucher => voucher.id)).toEqual([
      'max-hand-upgrade',
    ]);
    expect(loaded.game.round).toBe(5);
    expect(loaded.game.maxHands).toBe(4);
    expect(loaded.game.maxDiscards).toBe(4);
    expect(loaded.game.maxHandSize).toBe(8);
    expect(loaded.game.maxPlayingHand).toBe(6);
    expect(loaded.score.highestWin).toBe(321);
  });

  it('loads an old-format save without item data', () => {
    fakeStorage.pokerGameState = JSON.stringify({
      player: { chips: 88, unknown: 'ignored' },
      game: {
        round: 3,
        score: 420,
        maxHands: 5,
        maxDiscards: 4,
        maxHandSize: 8,
        maxPlayingHand: 6,
      },
      score: { highestWin: 999 },
      ui: { theme: 'dark', locale: 'pt-BR', unknown: true },
    });

    store.loadFromLocalStorage();

    expect(store.player.chips).toBe(88);
    expect(store.game.round).toBe(3);
    expect(store.game.maxHands).toBe(5);
    expect(store.game.maxDiscards).toBe(4);
    expect(store.game.maxHandSize).toBe(8);
    expect(store.game.maxPlayingHand).toBe(6);
    expect(store.player.jokers).toEqual([]);
    expect(store.player.vouchers).toEqual([]);
  });

  it('ignores unknown ids in a version 2 save', () => {
    fakeStorage.pokerGameState = JSON.stringify({
      version: 2,
      player: { chips: 50 },
      game: { round: 2 },
      score: {},
      jokers: ['unknown-joker', 'chips'],
      vouchers: ['unknown-voucher', 'hand-size-upgrade'],
      ui: {},
    });

    expect(() => store.loadFromLocalStorage()).not.toThrow();
    expect(store.player.jokers.map(joker => joker.id)).toEqual(['chips']);
    expect(store.player.vouchers.map(voucher => voucher.id)).toEqual([
      'hand-size-upgrade',
    ]);
  });
});
