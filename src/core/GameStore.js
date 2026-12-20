import Croupier from './Croupier.js';
import { RoundManager } from './GameRound.js';
import { ShopManager } from './Shop.js';
import { GameController } from './controllers/GameController.js';
import { PlayerController } from './controllers/PlayerController.js';
import { TableController } from './controllers/TableController.js';
import { ShopController } from './controllers/ShopController.js';
import { UIController } from './controllers/UIController.js';
import { PersistenceController } from './controllers/PersistenceController.js';
import {
  canTransition,
  getGameState,
  getPlayerState,
  getTableState,
  getCroupierState,
  getScoreState,
  getUIState,
  getPayoutTable,
} from './state/index.js';

export class Game {
  constructor() {
    this.game = getGameState();
    this.player = getPlayerState();
    this.table = getTableState();
    this.croupier = getCroupierState();
    this.score = getScoreState();
    this.ui = getUIState();
    this.table.payoutTable = getPayoutTable();

    this.subscribers = new Set();
    this._lifecycleListeners = {};
    this._gameCroupier = new Croupier(this.game.maxHandSize);
    this._roundManager = new RoundManager();
    this._shopManager = new ShopManager();

    this.playerController = new PlayerController({
      state: this,
      notify: () => this.notify(),
    });
    this.tableController = new TableController({
      state: this,
      croupier: this._gameCroupier,
      player: this.playerController,
      notify: () => this.notify(),
      setPhase: nextPhase => this._setPhase(nextPhase),
      applyModifierAction: (action, data) =>
        this._applyModifierAction(action, data),
    });
    this.shopController = new ShopController({
      state: this,
      shopManager: this._shopManager,
      notify: () => this.notify(),
      applyModifierAction: (action, data) =>
        this._applyModifierAction(action, data),
    });
    this.gameController = new GameController({
      state: this,
      roundManager: this._roundManager,
      shopManager: this._shopManager,
      croupier: this._gameCroupier,
      table: this.tableController,
      player: this.playerController,
      shop: this.shopController,
      notify: () => this.notify(),
      emit: (event, detail) => this._emit(event, detail),
      setPhase: nextPhase => this._setPhase(nextPhase),
      applyModifierAction: (action, data) =>
        this._applyModifierAction(action, data),
    });
    this.uiController = new UIController({
      state: this,
      notify: () => this.notify(),
    });
    this.persistenceController = new PersistenceController({
      state: this,
      emit: (event, detail) => this._emit(event, detail),
    });
  }

  on(event, handler) {
    if (!this._lifecycleListeners[event]) {
      this._lifecycleListeners[event] = new Set();
    }
    this._lifecycleListeners[event].add(handler);
    return () => this.off(event, handler);
  }

  off(event, handler) {
    this._lifecycleListeners[event]?.delete(handler);
  }

  _emit(event, detail) {
    this._lifecycleListeners[event]?.forEach(handler => handler(detail));
  }

  subscribe(callback) {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  getClonedStore() {
    return {
      game: { ...this.game },
      player: { ...this.player },
      table: { ...this.table },
      croupier: { ...this.croupier },
      score: { ...this.score },
      ui: { ...this.ui },
    };
  }

  notify() {
    const clonedStore = this.getClonedStore();
    this.subscribers.forEach(callback => callback(clonedStore));
  }

  _setPhase(nextPhase) {
    if (!canTransition(this.game.phase, nextPhase)) {
      // eslint-disable-next-line no-console
      console.warn(
        `[GameStore] Invalid phase transition: ${this.game.phase} -> ${nextPhase}`,
      );
      return false;
    }
    this.game.phase = nextPhase;
    return true;
  }

  commit() {
    const { phase } = this.game;
    const method = `commit${phase.charAt(0).toUpperCase()}${phase.slice(1)}`;
    const fn = this[method];
    if (typeof fn === 'function') fn.call(this);
  }

  shuffle() {
    this.tableController.shuffle();
  }

  startGame() {
    this.gameController.startGame();
  }

  resetGame(options) {
    this.gameController.resetGame(options);
  }

  prepareNextRound() {
    this.gameController.prepareNextRound();
  }

  startNextRound() {
    this.gameController.startNextRound();
  }

  dealCards() {
    this.tableController.dealCards();
  }

  commitDealing() {
    this.tableController.commitDealing();
  }

  toggleHoldCard(detail) {
    this.tableController.toggleHoldCard(detail);
  }

  evaluateHand() {
    this.tableController.evaluateHand();
  }

  handleSortBy(detail) {
    this.tableController.handleSortBy(detail);
  }

  discardCards(shouldUpdateDiscard = true) {
    this.tableController.discardCards(shouldUpdateDiscard);
  }

  commitDiscarding() {
    this.tableController.commitDiscarding();
    this.tableController.dealCards();
  }

  playCards() {
    this.tableController.playCards();
  }

  commitPlaying() {
    this.tableController.commitPlaying();
  }

  commitEvaluating() {
    this.tableController.commitEvaluating();
  }

  commitJoking() {
    this.tableController.commitJoking();
  }

  commitScoring() {
    this.gameController.commitScoring();
  }

  handleBuy(event) {
    this.shopController.handleBuy(event.detail ?? event);
  }

  handleSell(event) {
    this.shopController.handleSell(event.detail ?? event);
  }

  _applyModifierAction(action, data) {
    if (action === 'updateCards') {
      this.updateCards({ data });
      return;
    }
    if (action === 'update') {
      this.update(data);
      return;
    }
    if (typeof this[action] === 'function') {
      this[action](data);
    }
  }

  update({ base, data }) {
    this[base] = { ...this[base], ...data };
  }

  updateCards({ data }) {
    this._gameCroupier.increaseCardChips(
      data.validCards,
      data.chips,
    );
  }

  toggleSound() {
    this.uiController.toggleSound();
  }

  toggleAnimations() {
    this.uiController.toggleAnimations();
  }

  setTheme(theme) {
    this.uiController.setTheme(theme);
  }

  setLocale(locale) {
    this.uiController.setLocale(locale);
  }

  showModal(detail) {
    this.uiController.showModal(detail);
  }

  showModalContent(detail) {
    this.uiController.showModalContent(detail);
  }

  hideModal() {
    this.uiController.hideModal();
  }

  addNotification(message, type) {
    this.uiController.addNotification(message, type);
  }

  clearSavedData() {
    this.persistenceController.clearSavedData();
  }

  saveToLocalStorage() {
    this.persistenceController.saveToLocalStorage();
  }

  loadFromLocalStorage() {
    this.persistenceController.loadFromLocalStorage();
    this.notify();
  }
}

export default Game;
