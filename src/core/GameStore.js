import { ShopManager } from './Shop.js';
import { RoundManager } from './GameRound.js';
import Croupier from './Croupier.js';
import { dispatchModifiers } from './ModifierDispatcher.js';
import { markSeen, reloadSeen } from './utils/seenItems.js';
import { SCP1101UBRSecured } from './jokers/scp-1101-ubr-secured.js';
import {
  resolveScoringCards,
  computeHandChips,
  computePayout,
  buildRoundScores,
  buildRoundReset,
} from './ScoringEngine.js';

import {
  GamePhase,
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
  _gameCroupier;

  /** @type {RoundManager} */
  _roundManager;

  /** @type {ShopManager} */
  _shopManager;

  /**
   * Lifecycle event callbacks — subscribe via on() / off().
   * Replaces the direct _provider reference so the store never calls back
   * into the view layer.
   *
   * Supported events: 'roundWon' | 'gameOver' | 'scoreOverflow'
   */
  _lifecycleListeners = {};

  constructor() {
    this.game = getGameState();
    this.player = getPlayerState();
    this.table = getTableState();
    this.croupier = getCroupierState();
    this.score = getScoreState();
    this.ui = getUIState();
    this.subscribers = new Set();
    this.undoStack = [];
    this.redoStack = [];
    this.table.payoutTable = getPayoutTable();

    this._gameCroupier = new Croupier(this.game.maxHandSize);
    this._roundManager = new RoundManager();
    this._shopManager = new ShopManager();
  }

  // ---------------------------------------------------------------------------
  // Lifecycle event bus (replaces _provider circular dependency)
  // ---------------------------------------------------------------------------

  /**
   * Subscribe to a store lifecycle event.
   * @param {'roundWon'|'gameOver'|'scoreOverflow'} event
   * @param {Function} handler
   */
  on(event, handler) {
    if (!this._lifecycleListeners[event]) {
      this._lifecycleListeners[event] = new Set();
    }
    this._lifecycleListeners[event].add(handler);
    return () => this.off(event, handler);
  }

  /**
   * Unsubscribe from a store lifecycle event.
   */
  off(event, handler) {
    this._lifecycleListeners[event]?.delete(handler);
  }

  _emit(event, detail) {
    this._lifecycleListeners[event]?.forEach(handler => handler(detail));
  }

  // ---------------------------------------------------------------------------
  // State subscription (used by scp-provider to push context values)
  // ---------------------------------------------------------------------------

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

  // ---------------------------------------------------------------------------
  // Undo / redo
  // ---------------------------------------------------------------------------

  saveState() {
    const { ui, ...store } = this.getClonedStore();
    this.undoStack.push(JSON.stringify(store));
    this.redoStack = [];
  }

  undo() {
    if (this.undoStack.length > 0) {
      const { ui, ...store } = this.getClonedStore();
      const lastState = this.undoStack.pop();
      this.redoStack.push(JSON.stringify(store));

      const restored = JSON.parse(lastState);
      Object.assign(this.game, restored.game);
      Object.assign(this.player, restored.player);
      Object.assign(this.table, restored.table);
      Object.assign(this.croupier, restored.croupier);
      Object.assign(this.score, restored.score);

      this.notify();
      return true;
    }
    return false;
  }

  redo() {
    if (this.redoStack.length > 0) {
      const nextState = this.redoStack.pop();
      const { ui, ...store } = this.getClonedStore();
      this.undoStack.push(JSON.stringify(store));

      const restored = JSON.parse(nextState);
      Object.assign(this.game, restored.game);
      Object.assign(this.player, restored.player);
      Object.assign(this.table, restored.table);
      Object.assign(this.croupier, restored.croupier);
      Object.assign(this.score, restored.score);

      this.notify();
      return true;
    }
    return false;
  }

  // ---------------------------------------------------------------------------
  // Phase machine
  // ---------------------------------------------------------------------------

  /**
   * Transitions game.phase after validating the move against PhaseTransitions.
   * Logs a warning and no-ops on invalid transitions instead of silently
   * corrupting state.
   */
  _setPhase(nextPhase) {
    if (!canTransition(this.game.phase, nextPhase)) {
      // eslint-disable-next-line no-console
      console.warn(
        `[GameStore] Invalid phase transition: ${this.game.phase} → ${nextPhase}`,
      );
      return false;
    }
    this.game.phase = nextPhase;
    return true;
  }

  /**
   * Dispatches to the matching commit* method for the current phase.
   * Called by scp-provider when it receives a 'commitphase' event.
   */
  commit(ev) {
    const { phase } = this.game;
    const method = `commit${phase.charAt(0).toUpperCase()}${phase.slice(1)}`;
    const fn = this[method];

    if (typeof fn === 'function') {
      fn.call(this, ev);
    }
  }

  // ---------------------------------------------------------------------------
  // Game lifecycle
  // ---------------------------------------------------------------------------

  shuffle() {
    this._gameCroupier.shuffle();
  }

  startGame() {
    this.resetGame({ notify: false });
    this.prepareNextRound();
  }

  resetGame({ notify = true } = {}) {
    this.game = getGameState();
    this.player = getPlayerState();
    this.table = getTableState();
    this.croupier = getCroupierState();
    this.score = getScoreState();

    this.game.lastAction = 'Game reset';
    this._gameCroupier = new Croupier(this.game.maxHandSize);
    this.croupier.deck = this._gameCroupier.getDeck();

    this.table.payoutTable = getPayoutTable();
    this.undoStack = [];

    // Reset per-instance managers — no more global singleton state to worry about
    this._shopManager.reset();
    this._roundManager.reset();

    this.saveState();
    if (notify) {
      this.notify();
    }
  }

  prepareNextRound() {
    const roundData = this._roundManager.next();

    if (roundData.score === Number.POSITIVE_INFINITY) {
      this._emit('scoreOverflow', { round: roundData.round });
    }

    this.game = {
      ...this.game,
      status: 'round-start',
      ...roundData,
    };

    this.dealCards();
  }

  startNextRound() {
    const { playerReset, tableReset, gameReset } = buildRoundReset();

    Object.assign(this.player, playerReset);
    Object.assign(this.table, tableReset);
    Object.assign(this.game, gameReset);

    this.croupier.deck = this._gameCroupier.resetDeck();
    this.croupier.graveyard = this._gameCroupier.getGraveyard();

    this.prepareNextRound();
  }

  // ---------------------------------------------------------------------------
  // Dealing
  // ---------------------------------------------------------------------------

  dealCards() {
    this.saveState();

    this._gameCroupier.setMaxHandSize(this.game.maxHandSize);
    this._gameCroupier.dealCards();

    this.game.phase = GamePhase.DEALING;
    this.game.lastAction = 'Dealt cards';
    this.croupier.shuffleCount += 1;
    this.croupier.isDealing = true;
    this.croupier.deck = this._gameCroupier.getDeck();
    this.croupier.graveyard = this._gameCroupier.getGraveyard();
    this.ui.mappedCards = this._gameCroupier.getMappedCards();
    this.table.handRank = null;
    this.table.handPayout = { score: 0, multiplier: 0 };

    this.player.handsLeft = this.game.maxHands - this.player.handsPlayed;
    this.player.discardsLeft = this.game.maxDiscards - this.player.discards;
    this.table.selectedCards = 0;
    this.table.hand = this._gameCroupier.getHand();

    this.notify();
  }

  commitDealing() {
    if (!this._setPhase(GamePhase.HOLDING)) return;
    this._gameCroupier.setDealtCards();
    this.table.hand = this._gameCroupier.getHand();
    this.game.status = 'idle';
    this.notify();
  }

  // ---------------------------------------------------------------------------
  // Card selection & hand evaluation
  // ---------------------------------------------------------------------------

  toggleHoldCard({ id, selected }) {
    if (this.game.phase !== GamePhase.HOLDING) return;

    // Enforce the selection cap here, not only in the UI.
    const selectedNow = this._gameCroupier.getSelectedCards().length;
    if (selected && selectedNow >= this.game.maxPlayingHand) return;

    this.saveState();

    this._gameCroupier.setSelectedCard(id, selected);
    this.table.hand = this._gameCroupier.getHand();
    // Derive the count from the hand so repeated toggles can't drift it.
    this.table.selectedCards = this._gameCroupier.getSelectedCards().length;

    this.game.lastAction = `Toggled hold for card ${id}`;
    this.evaluateHand();
  }

  evaluateHand() {
    this.saveState();

    this.table.evaluated = this._gameCroupier.evaluateHand();
    const { rank, name, handPlayed } = this.table.evaluated;

    if (handPlayed.length === 0) {
      this.table.evaluated = null;
      this.table.handRank = null;
      this.table.handPayout = { score: 0, multiplier: 0 };
      this.notify();
      return;
    }

    this.table.handRank = rank;
    this.game.lastAction = `Hand evaluated: ${name}`;
    this.table.handPayout = { ...this.table.payoutTable[rank] };

    this.notify();
  }

  handleSortBy({ sortBy }) {
    this._gameCroupier.setSortBy(sortBy);
    this._gameCroupier.sortHand();
    this.table.hand = this._gameCroupier.sortHand();
    this.notify();
  }

  // ---------------------------------------------------------------------------
  // Discard
  // ---------------------------------------------------------------------------

  discardCards(shouldUpdateDiscard = true) {
    const allowedFromPhases = new Set([
      GamePhase.INITIAL,
      GamePhase.HOLDING,
      GamePhase.EVALUATING,
      GamePhase.SCORING,
    ]);

    if (!allowedFromPhases.has(this.game.phase)) return;

    if (shouldUpdateDiscard && this.player.discards >= this.game.maxDiscards) {
      return;
    }

    if (!this._setPhase(GamePhase.DISCARDING)) return;

    this.game.lastAction = 'Discard selected cards';
    this.saveState();

    if (shouldUpdateDiscard) {
      this.player.discards += 1;
      this.player.discardsLeft = this.game.maxDiscards - this.player.discards;
    }

    this.table.evaluated = null;
    this.notify();
  }

  commitDiscarding() {
    this._gameCroupier.handleDiscard();
    this.dealCards();
  }

  // ---------------------------------------------------------------------------
  // Play
  // ---------------------------------------------------------------------------

  playCards() {
    if (this.game.phase !== GamePhase.HOLDING) return;

    // `evaluated` starts as {} (truthy) and is only reset to null by a toggle,
    // so validate the actual selection instead of testing truthiness.
    const played = this.table.evaluated?.handPlayed?.length ?? 0;
    if (played === 0 || played > this.game.maxPlayingHand) return;

    this.saveState();
    this.game.lastAction = 'Play selected cards';

    if (!this._setPhase(GamePhase.PLAYING)) return;

    this.player.handsPlayed += 1;
    this._handlePlay();
  }

  _handlePlay() {
    const { rank, name } = this.table.evaluated;

    // Use ScoringEngine — no more inline card-scoring logic in the store
    this.table.hand = resolveScoringCards(this.table.hand, this.table.evaluated);
    const handChips = computeHandChips(this.table.hand);

    this.table.currentChips = handChips + this.table.handPayout.score;
    this.table.currentMult = this.table.handPayout.multiplier;

    this.table.payoutTable[rank].timesPlayed += 1;

    // Provisional payout, shown while the hand is being played. Jokers can
    // still change chips and mult, so stats and history are recorded later,
    // in commitJoking(), from the final payout.
    this.game.lastPayout = computePayout(handChips, this.table.handPayout);
    this.game.lastAction = `Hand played: ${name}`;

    this.notify();
  }

  commitPlaying() {
    this.croupier.isDealing = false;
    if (!this._setPhase(GamePhase.EVALUATING)) return;

    this.table.handPayout.score = this.table.currentChips;
    this._evaluateJokers();

    this.game.lastAction = 'Ready for evaluate';
    this.notify();
  }

  // ---------------------------------------------------------------------------
  // Joker evaluation
  // ---------------------------------------------------------------------------

  _evaluateJokers() {
    const actions = dispatchModifiers(
      'onEvaluated',
      this.player.jokers,
      this,
      (action, data) => {
        const fn = this[action];
        if (typeof fn === 'function') fn.call(this, data);
      },
    );
    this.table.jokerActions = actions;
  }

  commitEvaluating() {
    if (this.player.jokers.length) {
      if (!this._setPhase(GamePhase.JOKING)) return;

      const actions = dispatchModifiers(
        'onScored',
        this.player.jokers,
        this,
        (action, data) => {
          const fn = this[action];
          if (typeof fn === 'function') fn.call(this, data);
        },
      );
      this.table.jokerScoredActions = actions;
      this.notify();
    } else {
      this.commitJoking();
    }
  }

  commitJoking() {
    if (!this._setPhase(GamePhase.SCORING)) return;

    this.table.handPayout.score = this.table.currentChips;
    this.table.handPayout.multiplier = this.table.currentMult;
    this.game.lastPayout =
      this.table.handPayout.score * this.table.handPayout.multiplier;

    this.player.score += this.game.lastPayout;
    this._recordHandResult(this.game.lastPayout);
    this.notify();
  }

  /**
   * Records the final result of a played hand, after jokers have modified
   * chips and mult: winnings, win/loss stats and the game history entry.
   */
  _recordHandResult(payout) {
    this.player.winnings = payout;

    if (payout > 0) {
      this.score.totalWins += 1;
      this.score.currentStreak += 1;
      this.score.bestStreak = Math.max(this.score.bestStreak, this.score.currentStreak);
      this.score.highestWin = Math.max(this.score.highestWin, payout);
    } else {
      this.score.totalLosses += 1;
      this.score.currentStreak = 0;
    }

    this.game.gameHistory.push({
      round: this.game.round,
      hand: [...this.table.hand],
      rank: this.table.handRank,
      payout,
      timestamp: new Date().toISOString(),
    });
  }

  // ---------------------------------------------------------------------------
  // Scoring & round resolution
  // ---------------------------------------------------------------------------

  commitScoring() {
    this.table.handPayout = { score: 0, multiplier: 0 };
    this.game.lastPayout = 0;
    this.table.currentChips = 0;
    this.table.currentMult = 0;
    this.table.jokerScores = [];

    // Round won
    if (this.player.score >= this.game.score) {
      this.croupier.isDealing = false;
      if (!this._setPhase(GamePhase.SHOPPING)) return;

      this.game.lastAction = 'Ready for next round';

      dispatchModifiers('onRoundEnd', this.player.jokers, this, (action, data) => {
        const fn = this[action];
        if (typeof fn === 'function') fn.call(this, data);
      });

      this._updateGameScores();
      this._prepareShop();

      // Notify view layer via lifecycle event — no direct provider call
      this._emit('roundWon', { modal: 'next-round', tab: 'score' });
      return;
    }

    // Game over
    if (this.player.handsPlayed === this.game.maxHands) {
      if (!this._setPhase(GamePhase.GAME_OVER)) return;
      this.game.lastAction = 'Game Over - Insufficient chips';

      this._updateGameScores();

      this._emit('gameOver', { modal: 'game-over' });
      return;
    }

    // Still hands remaining — deal again
    this.discardCards(false);
  }

  _updateGameScores() {
    const { roundScores, totalPayout } = buildRoundScores(this.game, this.player);
    this.game.roundScores = roundScores;
    this.game.totalPayout = totalPayout;
    this.player.chips += totalPayout;
  }

  // ---------------------------------------------------------------------------
  // Shop
  // ---------------------------------------------------------------------------

  _prepareShop() {
    this.game.jokers = this._shopManager.getJokers(this.game);

    dispatchModifiers('onPicked', this.game.jokers, this, (action, data) => {
      const fn = this[action];
      if (typeof fn === 'function') fn.call(this, data);
    });

    this.game.vouchers = this._shopManager.getVouchers(this.game);
    markSeen(...this.game.jokers, ...this.game.vouchers);
  }

  handleBuy(ev) {
    const { type, uuid } = ev.detail;
    const capacityKey = {
      jokers: 'maxPlayerJokers',
      consumables: 'maxPlayerConsumables',
    };

    if (this.player[type].length >= this.game[capacityKey[type]]) {
      return;
    }

    const shelfItem = this.game[type].find(item => item.uuid === uuid);
    if (!shelfItem) return;

    // An item stays on the shelf after purchase (flagged sold by onBuy()), so
    // the store must reject it instead of relying on the UI to disable it.
    if (shelfItem.sold) return;

    // No duplicate jokers — each id can only be held once at a time.
    if (type === 'jokers' && this.player.jokers.some(j => j.id === shelfItem.id)) {
      return;
    }

    // Block buying solo UBR jokers when the fused Secured version is already held.
    const UBR_SOLO_IDS = new Set(['scp-1101-ubr', 'scp-1000-ubr']);
    if (
      type === 'jokers' &&
      UBR_SOLO_IDS.has(shelfItem.id) &&
      this.player.jokers.some(j => j.id === 'scp-1101-ubr-secured')
    ) {
      return;
    }

    if (shelfItem.price > this.player.chips) {
      return;
    }

    this.player.chips -= shelfItem.price;
    const onBuy = shelfItem.onBuy && shelfItem.onBuy(this);

    // Fusion: buying one half while the other is already equipped.
    if (onBuy?.action === 'fuseJokers') {
      const { partnerUuid } = onBuy;
      const partnerIdx = this.player.jokers.findIndex(j => j.uuid === partnerUuid);
      if (partnerIdx !== -1) {
        const partner = this.player.jokers[partnerIdx];
        const onPartnerSell = partner.onSell && partner.onSell(this);
        if (onPartnerSell) this.update(onPartnerSell);
        this.player.jokers.splice(partnerIdx, 1);
      }

      // Remove both solo jokers from the shelf so they can't be re-bought
      // until the Secured joker is sold.
      this.game.jokers = this.game.jokers.filter(
        j => j.uuid !== uuid && j.uuid !== partnerUuid,
      );

      const secured = new SCP1101UBRSecured({});

      const onSecuredBuy = secured.onBuy && secured.onBuy(this);

      if (onSecuredBuy) this.update(onSecuredBuy);
      this.player.jokers.push(secured);
      this.notify();
      return;
    }

    if (onBuy) this.update(onBuy);
    this.player[type].push(shelfItem);
    this.notify();
  }

  handleSell(ev) {
    const { type, uuid } = ev.detail;

    const idx = this.player[type].findIndex(item => item.uuid === uuid);
    if (idx === -1) return;

    const item = this.player[type][idx];

    // Read the refund BEFORE onSell(): it clears the item's sold flag, which
    // makes the `price` getter return the full price instead of the sell price.
    const refund = item.price;
    const onSell = item.onSell && item.onSell(this);

    this.player[type].splice(idx, 1);
    if (onSell) this.update(onSell);

    this.player.chips += refund;
    this.notify();
  }

  // ---------------------------------------------------------------------------
  // Generic state updaters (called by joker/voucher action results)
  // ---------------------------------------------------------------------------

  update({ base, data }) {
    this[base] = { ...this[base], ...data };
  }

  updateCards({ data }) {
    this._gameCroupier.increaseCardChips(data.validCards, data.chips);
  }

  // ---------------------------------------------------------------------------
  // UI helpers
  // ---------------------------------------------------------------------------

  toggleSound() {
    this.ui.soundEnabled = !this.ui.soundEnabled;
    this.notify();
  }

  toggleAnimations() {
    this.ui.animationsEnabled = !this.ui.animationsEnabled;
    this.notify();
  }

  setTheme(theme) {
    this.ui.theme = theme;
    this.notify();
  }

  setLocale(locale) {
    this.ui.locale = locale;
    this.notify();
  }

  showModal({ modal, tab }) {
    this.ui.activeModal = modal;
    this.ui.activeModalTab = tab;
    this.notify();
  }

  showModalContent({ tab }) {
    this.ui.activeModalTab = tab;
    this.notify();
  }

  hideModal() {
    this.ui.activeModal = null;
    this.notify();
  }

  addNotification(message, type = 'info') {
    this.ui.notifications.push({
      id: Date.now(),
      message,
      type,
      timestamp: new Date(),
    });

    setTimeout(() => {
      this.ui.notifications.shift();
      this.notify();
    }, 5000);

    this.notify();
  }

  // ---------------------------------------------------------------------------
  // Persistence
  // ---------------------------------------------------------------------------

  clearSavedData() {
    localStorage.removeItem('pokerGameState');
    localStorage.removeItem('scp_poker_seen_items');
    reloadSeen();
  }

  saveToLocalStorage() {
    const saveData = {
      player: { chips: this.player.chips },
      game: { score: this.score, round: this.game.round },
      ui: {
        theme: this.ui.theme,
        locale: this.ui.locale,
        soundEnabled: this.ui.soundEnabled,
        animationsEnabled: this.ui.animationsEnabled,
      },
    };

    localStorage.setItem('pokerGameState', JSON.stringify(saveData));
  }

  loadFromLocalStorage() {
    const saved = JSON.parse(localStorage.getItem('pokerGameState'));
    if (saved) {
      Object.assign(this.player, saved.player);
      Object.assign(this.score, saved.score);
      this.game.round = saved.game?.round || 1;
      Object.assign(this.ui, saved.ui);
      if (saved.ui?.locale) {
        this._emit('localeRestored', { locale: saved.ui.locale });
      }
      this.notify();
    }
  }
}

export default Game;
