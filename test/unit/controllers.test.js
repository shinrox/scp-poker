/* eslint-disable import/no-extraneous-dependencies, no-undef */
import { describe, it, expect, vi } from 'vitest';
import Croupier from '../../src/core/Croupier.js';
import { PlayerController } from '../../src/core/controllers/PlayerController.js';
import { TableController } from '../../src/core/controllers/TableController.js';
import { ShopController } from '../../src/core/controllers/ShopController.js';
import { UIController } from '../../src/core/controllers/UIController.js';
import { PersistenceController } from '../../src/core/controllers/PersistenceController.js';
import GameStore from '../../src/core/GameStore.js';
import {
  getGameState,
  getPlayerState,
  getTableState,
  getCroupierState,
  getScoreState,
  getUIState,
  getPayoutTable,
  GamePhase,
} from '../../src/core/state/index.js';

function createState() {
  return {
    game: getGameState(),
    player: getPlayerState(),
    table: getTableState(),
    croupier: getCroupierState(),
    score: getScoreState(),
    ui: getUIState(),
  };
}

describe('PlayerController', () => {
  it('records discards, plays, and final hand payouts', () => {
    const state = createState();
    state.game.maxHands = 3;
    state.game.maxDiscards = 3;
    state.game.round = 2;
    state.table.hand = [];
    const controller = new PlayerController({
      game: state.game,
      playerState: state.player,
      table: state.table,
      score: state.score,
    });

    controller.recordDiscard();
    controller.recordPlay();
    controller.recordHandResult(120);

    expect(state.player.discards).toBe(1);
    expect(state.player.discardsLeft).toBe(2);
    expect(state.player.discardsCount).toBe(1);
    expect(state.player.handsPlayed).toBe(1);
    expect(state.player.playedCount).toBe(1);
    expect(state.player.roundScore).toBe(120);
    expect(state.score.highestWin).toBe(120);
    expect(state.game.gameHistory).toHaveLength(1);
  });
});

describe('TableController', () => {
  it('enforces the maximum held-card count', () => {
    const state = createState();
    state.game.phase = GamePhase.HOLDING;
    state.game.maxPlayingHand = 2;
    state.table.payoutTable = getPayoutTable();
    const croupier = new Croupier(state.game.maxHandSize);
    croupier.dealCards();
    const player = new PlayerController({ state, notify: vi.fn() });
    const setPhase = vi.fn(() => true);
    const controller = new TableController({
      game: state.game,
      playerState: state.player,
      table: state.table,
      croupierState: state.croupier,
      ui: state.ui,
      modifierContext: state,
      croupier,
      player,
      notify: vi.fn(),
      setPhase,
      applyModifierAction: vi.fn(),
    });

    const cards = croupier.getHand();
    cards.slice(0, 4).forEach(card => {
      controller.toggleHoldCard({ id: card.id, selected: true });
    });

    expect(state.table.selectedCards).toBe(2);
  });

  it('restores rank sorting when the deck is reset', () => {
    const croupier = new Croupier(7);
    croupier.setSortBy('suit');
    expect(croupier._sortBy).toBe('suit');

    croupier.resetDeck();
    expect(croupier._sortBy).toBe('rank');
  });
});

describe('ShopController', () => {
  it('buys an available joker once and reduces chips', () => {
    const state = createState();
    state.game.maxPlayerJokers = 5;
    state.player.chips = 10;
    const item = {
      id: 'test-joker',
      uuid: 'joker-1',
      price: 5,
      sold: false,
      onBuy() {
        this.sold = true;
      },
    };
    state.game.jokers = [item];

    const controller = new ShopController({
      game: state.game,
      playerState: state.player,
      modifierContext: state,
      shopManager: {
        getJokers: vi.fn(),
        getVouchers: vi.fn(),
      },
      notify: vi.fn(),
      applyModifierAction: vi.fn(),
    });

    controller.handleBuy({ type: 'jokers', uuid: item.uuid });

    expect(state.player.chips).toBe(5);
    expect(state.player.jokers).toEqual([item]);
    expect(state.player.itemsBought).toBe(1);

    controller.handleBuy({ type: 'jokers', uuid: item.uuid });
    expect(state.player.chips).toBe(5);
  });
});

describe('UI and persistence controllers', () => {
  it('updates UI state and saves/restores the supported fields', () => {
    const state = createState();
    const ui = new UIController({ ui: state.ui, notify: vi.fn() });
    ui.setTheme('dark');
    ui.showModal({ modal: 'help', tab: 'info' });

    expect(state.ui.theme).toBe('dark');
    expect(state.ui.activeModal).toBe('help');

    const values = {};
    globalThis.localStorage = {
      getItem: key => values[key] ?? null,
      setItem: (key, value) => {
        values[key] = value;
      },
      removeItem: key => {
        delete values[key];
      },
    };

    const persistence = new PersistenceController({
      game: state.game,
      playerState: state.player,
      score: state.score,
      ui: state.ui,
      emit: vi.fn(),
    });
    state.player.chips = 77;
    state.game.round = 4;
    persistence.saveToLocalStorage();

    expect(values.pokerGameState).toBeTruthy();
    state.player.chips = 0;
    persistence.loadFromLocalStorage();
    expect(state.player.chips).toBe(77);
  });
});

describe('GameStore controller wiring', () => {
  it('injects state slices instead of the GameStore instance', () => {
    const store = new GameStore();

    for (const controller of [
      store.playerCtl,
      store.tableController,
      store.shopController,
      store.gameController,
      store.uiController,
      store.persistenceController,
    ]) {
      expect(Object.values(controller)).not.toContain(store);
    }

    expect(store.tableController.game).toBe(store.game);
    expect(store.shopController.playerState).toBe(store.player);
    expect(store.uiController.ui).toBe(store.ui);
    expect(store.tableController.modifierContext).not.toBe(store);
    expect(Object.keys(store._modifierContext)).toEqual([
      'game',
      'player',
      'table',
    ]);
    expect(Object.values(store._services)).not.toContain(store);
  });

  it('keeps injected state references stable across reset', () => {
    const store = new GameStore();
    const { game, player } = store;
    const resetShop = vi.spyOn(store._shopManager, 'reset');

    store.resetGame();

    expect(store.game).toBe(game);
    expect(store.player).toBe(player);
    expect(store.tableController.game).toBe(game);
    expect(store.playerCtl.playerState).toBe(player);
    expect(resetShop).toHaveBeenCalledOnce();
  });
});
