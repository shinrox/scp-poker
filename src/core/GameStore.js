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
} from './state/index.js';

export class Game {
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
    this.game = GameState;
    this.player = PlayerState;
    this.table = TableState;
    this.croupier = CroupierState;
    this.score = ScoreState;
    this.ui = UIState;
    this.subscribers = new Set();
    this.undoStack = [];
    this.redoStack = [];

    this.gameCroupier = new Croupier();
  }

  subscribe(callback) {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  notify() {
    // Clone the store to ensure reactivity works properly
    const clonedStore = {
      game: { ...this.game },
      player: { ...this.player },
      table: { ...this.table },
      croupier: { ...this.croupier },
      ui: { ...this.ui },
    };

    this.subscribers.forEach(callback => callback(clonedStore));
  }

  saveState() {
    this.undoStack.push(
      JSON.stringify({
        game: { ...this.game },
        player: { ...this.player },
        table: { ...this.table },
        croupier: { ...this.croupier },
      }),
    );

    if (this.undoStack.length > 50) {
      this.undoStack.shift();
    }

    this.redoStack = [];
  }

  undo() {
    if (this.undoStack.length > 0) {
      const lastState = this.undoStack.pop();
      this.redoStack.push(
        JSON.stringify({
          game: { ...this.game },
          player: { ...this.player },
          table: { ...this.table },
          croupier: { ...this.croupier },
        }),
      );

      const restored = JSON.parse(lastState);
      Object.assign(this.game, restored.game);
      Object.assign(this.player, restored.player);
      Object.assign(this.table, restored.table);
      Object.assign(this.croupier, restored.croupier);

      this.notify();
      return true;
    }
    return false;
  }

  redo() {
    if (this.redoStack.length > 0) {
      const nextState = this.redoStack.pop();
      this.undoStack.push(
        JSON.stringify({
          game: { ...this.game },
          player: { ...this.player },
          table: { ...this.table },
          croupier: { ...this.croupier },
        }),
      );

      const restored = JSON.parse(nextState);
      Object.assign(this.game, restored.game);
      Object.assign(this.player, restored.player);
      Object.assign(this.table, restored.table);
      Object.assign(this.croupier, restored.croupier);

      this.notify();
      return true;
    }
    return false;
  }

  shuffle() {
    this.gameCroupier.shuffle();
    this.croupier.deck = this.gameCroupier.getDeck();
  }

  startGame() {
    this.croupier.deck = this.gameCroupier.getDeck();

    this.dealCards();
  }

  dealCards() {
    this.saveState();

    this.gameCroupier.dealCards(
      this.game.maxHandSize - this.player.hand.length,
    );

    this.player.hand = this.gameCroupier.getPlayerHand();

    this.game.phase = GamePhase.DEALING;
    this.game.lastAction = 'Dealt cards';
    this.croupier.shuffleCount += 1;
    this.croupier.isDealing = true;

    console.log('deal cards', { ...this.player });
    this.notify();

    setTimeout(() => {
      this.croupier.isDealing = false;
      this.game.phase = GamePhase.HOLDING;
      this.notify();
    }, 100);
  }

  toggleHoldCard({ cardId, selected }) {
    if (this.game.phase === GamePhase.HOLDING) {
      this.saveState();

      this.gameCroupier.setSelectedCard(cardId, selected);
      this.player.hand = this.gameCroupier.getPlayerHand();

      this.game.lastAction = `Toggled hold for card ${cardId}`;
      this.evaluateHand();

      setTimeout(() => {
        this.croupier.isDealing = false;
        this.game.phase = GamePhase.HOLDING;
        this.notify();
      }, 100);
    }
  }

  discardCards(updateDiscards = true) {
    if (
      this.game.phase === GamePhase.HOLDING ||
      this.game.phase === GamePhase.PLAYING
    ) {
      this.saveState();

      // if (this.player.discards >= this.game.maxDiscards) {
      //   return;
      // }

      this.gameCroupier.handleDiscard();
      this.player.hand = this.gameCroupier.getPlayerHand();

      if (updateDiscards) {
        this.player.discards += 1;
      }

      this.game.phase = GamePhase.DISCARDING;
      this.game.lastAction = `Discard selected cards`;

      // this.croupier.shuffleCount += 1;
      this.croupier.isDealing = true;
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

      this.player.handsPlayed += 1;
      this.game.lastAction = `Play selected cards`;

      this.game.phase = GamePhase.PLAYING;
      this.evaluateHand();

      this.handlePlay();

      setTimeout(() => {
        this.handlePlay();
      }, 100);
    }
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

      if (this.player.score >= this.game.score) {
        this.croupier.isDealing = false;
        this.game.phase = GamePhase.PLAYING;
        this.player.handRank = null;
        this.player.handsPlayed = 0;
        this.game.score = Math.ceil(this.game.score * 1.4);
        this.game.lastAction = 'Ready for next round';
        this.notify();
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

    this.player.evaluated = this.gameCroupier.evaluateHand();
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

  // Helper methods
  calculatePayout(rank, handScore) {
    return handScore * (this.payoutTable[rank - 1] || 0);
  }

  // UI Actions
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
    this.saveState();

    this.player = new PlayerState();
    this.game = new GameState();
    this.croupier = new CroupierState();

    this.game.phase = GamePhase.HOLDING;
    this.game.lastAction = 'Game reset';

    this.notify();
  }

  // Persistence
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
