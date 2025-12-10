import Croupier from './Croupier.js';

import {
  HandRanking,
  GamePhase,
  GameState,
  PlayerState,
  TableState,
  CroupierState,
  ScoreState,
  UIState,
  gameConfig,
} from './state/index.js';

export class Game {
  _gameCroupier;

  payoutTable = {
    [HandRanking.HIGH_CARD]: 1,
    [HandRanking.ONE_PAIR]: 2,
    [HandRanking.TWO_PAIR]: 3,
    [HandRanking.THREE_OF_A_KIND]: 4,
    [HandRanking.STRAIGHT]: 5,
    [HandRanking.FLUSH]: 7,
    [HandRanking.FULL_HOUSE]: 9,
    [HandRanking.FOUR_OF_A_KIND]: 25,
    [HandRanking.STRAIGHT_FLUSH]: 50,
    [HandRanking.ROYAL_FLUSH]: 250,
  };

  constructor() {
    this._gameCroupier = new Croupier(gameConfig.maxHandSize);

    this.game = { ...GameState };
    this.player = { ...PlayerState };
    this.table = { ...TableState };
    this.croupier = { ...CroupierState };
    this.score = { ...ScoreState };
    this.ui = { ...UIState };
    this.subscribers = new Set();
    this.undoStack = [];
    this.redoStack = [];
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

    console.log('notify', clonedStore);

    this.subscribers.forEach(callback => callback(clonedStore));
  }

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

  shuffle() {
    this._gameCroupier.shuffle();
  }

  startGame() {
    this.dealCards();
  }

  dealCards() {
    this.saveState();

    this._gameCroupier.dealCards(
      this.game.maxHandSize - this.player.hand.length,
    );

    this.player.hand = this._gameCroupier.getHand();

    this.game.phase = GamePhase.DEALING;
    this.game.lastAction = 'Dealt cards';
    this.croupier.shuffleCount += 1;
    this.croupier.isDealing = true;
    this.croupier.deck = this._gameCroupier.getDeck();
    this.croupier.graveyard = this._gameCroupier.getGraveyard();

    console.log('deal cards', { ...this.player });
    this.notify();

    setTimeout(() => {
      this.croupier.isDealing = false;
      this.game.phase = GamePhase.HOLDING;
      this.notify();
    }, 100);
  }

  toggleHoldCard({ id, selected }) {
    if (this.game.phase === GamePhase.HOLDING) {
      this.saveState();

      this._gameCroupier.setSelectedCard(id, selected);
      this.player.hand = this._gameCroupier.getHand();

      this.game.lastAction = `Toggled hold for card ${id}`;
      this.evaluateHand();

      setTimeout(() => {
        this.croupier.isDealing = false;
        this.game.phase = GamePhase.HOLDING;
        this.notify();
      }, 100);
    }
  }

  discardCards(shouldUpdateDiscard = true) {
    if (
      this.game.phase === GamePhase.HOLDING ||
      this.game.phase === GamePhase.PLAYING
    ) {
      if (
        shouldUpdateDiscard &&
        this.player.discards >= this.game.maxDiscards
      ) {
        return;
      }

      this.saveState();

      this._gameCroupier.handleDiscard();
      this.player.hand = this._gameCroupier.getHand();

      if (shouldUpdateDiscard) {
        this.player.discards += 1;
      }

      this.game.phase = GamePhase.DISCARDING;
      this.game.lastAction = `Discard selected cards`;

      // this.croupier.shuffleCount += 1;
      this.croupier.isDealing = true;
      this.croupier.deck = this._gameCroupier.getDeck();
      this.croupier.graveyard = this._gameCroupier.getGraveyard();
      this.player.evaluated = null;

      this.notify();

      setTimeout(() => {
        this.croupier.isDealing = false;
        this.game.phase = GamePhase.HOLDING;
        this.notify();
      }, 100);
    }
  }

  playCards() {
    if (this.game.phase === GamePhase.HOLDING) {
      this.saveState();
      this.evaluateHand();

      if (!this.player.evaluated) {
        this.game.phase = GamePhase.HOLDING;
        this.notify();
        return;
      }

      this.player.handsPlayed += 1;
      this.game.lastAction = `Play selected cards`;
      this.game.phase = GamePhase.PLAYING;

      setTimeout(() => {
        this.handlePlay();
      }, 100);
    }
  }

  handleSortBy({ sortBy }) {
    this._gameCroupier.setSortBy(sortBy);
    this._gameCroupier.sortHand();
    this.player.hand = this._gameCroupier.sortHand();
    this.notify();
  }

  handlePlay() {
    const { rank, name, handScore } = this.player.evaluated;
    const payout = this.calculatePayout(rank, handScore);

    this.player.winnings = payout;
    this.player.chips += payout;
    this.player.score += payout;

    if (payout > 0) {
      this.score.totalWins += 1;
      this.score.currentStreak += 1;
      this.score.bestStreak = Math.max(
        this.score.bestStreak,
        this.score.currentStreak,
      );
      this.score.highestWin = Math.max(this.score.highestWin, payout);
    } else {
      this.score.totalLosses += 1;
      this.score.currentStreak = 0;
    }

    this.game.lastPayout = payout;
    this.game.phase = GamePhase.PLAYING;
    this.game.lastAction = `Hand evaluated: ${name}`;

    this.game.gameHistory.push({
      round: this.game.round,
      hand: [...this.player.hand],
      rank,
      payout,
      timestamp: new Date().toISOString(),
    });

    this.game.round += 1;
    this.notify();

    setTimeout(() => {
      if (this.player.score >= this.game.score) {
        this.croupier.isDealing = false;
        this.game.phase = GamePhase.PLAYING;
        this.player.handRank = null;
        this.player.handsPlayed = 0;
        this.player.score = 0;
        this.player.discards = 0;
        this.game.score = Math.ceil(this.game.score * 1.4);
        this.game.lastAction = 'Ready for next round';
        this.notify();
        this.discardCards(false);
        return;
      }

      if (this.player.handsPlayed < this.game.maxHands) {
        this.croupier.isDealing = false;
        this.game.phase = GamePhase.PLAYING;
        // this.player.winnings = 0;
        this.player.handRank = null;
        this.game.lastAction = 'Ready for next hand';
        // this.notify();
        this.discardCards(false);
        return;
      }

      this.game.phase = GamePhase.GAME_OVER;
      this.game.lastAction = 'Game Over - Insufficient chips';
      this.notify();
    }, 200);
  }

  evaluateHand() {
    this.saveState();

    this.player.evaluated = this._gameCroupier.evaluateHand();
    const { rank, name, handPlayed } = this.player.evaluated;
    this.game.phase = GamePhase.EVALUATING;

    if (handPlayed.length === 0) {
      this.player.evaluated = null;
      this.player.handRank = null;
      this.notify();
      return;
    }

    this.player.handRank = rank;
    this.game.lastAction = `Hand evaluated: ${name}`;

    this.notify();
  }

  calculatePayout(rank, handScore) {
    return handScore * (this.payoutTable[rank - 1] || 0);
  }

  toggleSound() {
    this.ui.soundEnabled = !this.ui.soundEnabled;
    this.notify();
  }

  toggleAnimations() {
    this.ui.animationsEnabled = !this.ui.animationsEnabled;
    this.notify();
  }

  showModal(modalName) {
    this.ui.activeModal = modalName;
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

  resetGame() {
    this.player = { ...PlayerState };
    this.game = { ...GameState };
    this.table = { ...TableState };
    this.croupier = { ...CroupierState };
    this.score = { ...ScoreState };

    this.game.phase = GamePhase.HOLDING;
    this.game.lastAction = 'Game reset';
    this.undoStack = [];

    this.saveState();
    this.notify();
  }

  saveToLocalStorage() {
    const saveData = {
      player: {
        chips: this.player.chips,
      },
      game: {
        score: this.score,
        round: this.game.round,
      },
      ui: {
        theme: this.ui.theme,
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
      this.game.round = saved.game.round || 1;
      Object.assign(this.ui, saved.ui);
      this.notify();
    }
  }
}

export default Game;
