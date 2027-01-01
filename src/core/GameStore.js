import Croupier from './Croupier.js';
import { RoundManager } from './GameRound.js';
import { ShopManager } from './Shop.js';
import { GameController } from './controllers/GameController.js';
import { PlayerController } from './controllers/PlayerController.js';
import { TableController } from './controllers/TableController.js';
import { ShopController } from './controllers/ShopController.js';
import { UIController } from './controllers/UIController.js';
import { PersistenceController } from './controllers/PersistenceController.js';
import { createGameServices } from './controllers/GameServices.js';
import {
  GamePhase,
  getGameState,
  getPlayerState,
  getTableState,
  getCroupierState,
  getScoreState,
  getUIState,
  getPayoutTable,
} from './state/index.js';

const COMMIT_METHODS = {
  [GamePhase.DEALING]: 'commitDealing',
  [GamePhase.DISCARDING]: 'commitDiscarding',
  [GamePhase.PLAYING]: 'commitPlaying',
  [GamePhase.EVALUATING]: 'commitEvaluating',
  [GamePhase.JOKING]: 'commitJoking',
  [GamePhase.SCORING]: 'commitScoring',
};

export class Game {
  constructor({ rng = Math.random } = {}) {
    this.game = getGameState();
    this.player = getPlayerState();
    this.table = getTableState();
    this.croupier = getCroupierState();
    this.score = getScoreState();
    this.ui = getUIState();
    this.table.payoutTable = getPayoutTable();

    this.subscribers = new Set();
    this._lifecycleListeners = {};
    this._gameCroupier = new Croupier(this.game.maxHandSize, rng);
    this._roundManager = new RoundManager();
    this._shopManager = new ShopManager();
    this._state = {
      game: this.game,
      player: this.player,
      table: this.table,
      croupier: this.croupier,
      score: this.score,
      ui: this.ui,
    };
    this._modifierContext = {
      game: this.game,
      player: this.player,
      table: this.table,
    };
    this._services = createGameServices({
      state: this._state,
      modifierContext: this._modifierContext,
      subscribers: this.subscribers,
      lifecycleListeners: this._lifecycleListeners,
      croupier: this._gameCroupier,
    });

    this.playerCtl = new PlayerController({
      game: this.game,
      playerState: this.player,
      table: this.table,
      score: this.score,
    });
    this.tableController = new TableController({
      game: this.game,
      playerState: this.player,
      table: this.table,
      croupierState: this.croupier,
      ui: this.ui,
      modifierContext: this._modifierContext,
      croupier: this._gameCroupier,
      playerCtl: this.playerCtl,
      notify: this._services.notify,
      setPhase: this._services.setPhase,
      applyModifierAction: this._services.applyModifierAction,
    });
    this.shopController = new ShopController({
      game: this.game,
      playerState: this.player,
      modifierContext: this._modifierContext,
      shopManager: this._shopManager,
      notify: this._services.notify,
      applyModifierAction: this._services.applyModifierAction,
    });
    this.gameController = new GameController({
      game: this.game,
      playerState: this.player,
      tableState: this.table,
      croupierState: this.croupier,
      score: this.score,
      modifierContext: this._modifierContext,
      roundManager: this._roundManager,
      shopManager: this._shopManager,
      croupier: this._gameCroupier,
      table: this.tableController,
      playerCtl: this.playerCtl,
      shop: this.shopController,
      notify: this._services.notify,
      emit: this._services.emit,
      setPhase: this._services.setPhase,
      applyModifierAction: this._services.applyModifierAction,
    });
    this.uiController = new UIController({
      ui: this.ui,
      notify: this._services.notify,
    });
    this.persistenceController = new PersistenceController({
      game: this.game,
      playerState: this.player,
      table: this.table,
      score: this.score,
      ui: this.ui,
      emit: this._services.emit,
      roundManager: this._roundManager,
      croupier: this._gameCroupier,
      modifierContext: this._modifierContext,
      applyModifierAction: this._services.applyModifierAction,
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

  subscribe(callback) {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  getClonedStore() {
    return this._services.getClonedStore();
  }

  notify() {
    this._services.notify();
  }

  _setPhase(nextPhase) {
    return this._services.setPhase(nextPhase);
  }

  commit() {
    const { phase } = this.game;
    const method = COMMIT_METHODS[phase];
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
    if (this.persistenceController.loadFromLocalStorage()) {
      this.gameController.prepareNextRound();
    }
    this.notify();
  }
}

export default Game;
