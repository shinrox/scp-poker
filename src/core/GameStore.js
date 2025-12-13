import Croupier from './Croupier.js';
import { getNextRound, resetRounds } from './GameRound.js';

import {
  HandRanking,
  HandRankingNames,
  GamePhase,
  GameState,
  PlayerState,
  TableState,
  CroupierState,
  ScoreState,
  UIState,
  gameConfig,
} from './state/index.js';

const getPayoutTable = () => ({
  [HandRanking.HIGH_CARD]: {
    name: HandRankingNames.HIGH_CARD,
    score: 5,
    multiplier: 1,
    timesPlayed: 0,
    lvl: 1,
  },
  [HandRanking.ONE_PAIR]: {
    name: HandRankingNames.ONE_PAIR,
    score: 10,
    multiplier: 2,
    timesPlayed: 0,
    lvl: 1,
  },
  [HandRanking.TWO_PAIR]: {
    name: HandRankingNames.TWO_PAIR,
    score: 20,
    multiplier: 2,
    timesPlayed: 0,
    lvl: 1,
  },
  [HandRanking.THREE_OF_A_KIND]: {
    name: HandRankingNames.THREE_OF_A_KIND,
    score: 30,
    multiplier: 3,
    timesPlayed: 0,
    lvl: 1,
  },
  [HandRanking.STRAIGHT]: {
    name: HandRankingNames.STRAIGHT,
    score: 30,
    multiplier: 4,
    timesPlayed: 0,
    lvl: 1,
  },
  [HandRanking.FLUSH]: {
    name: HandRankingNames.FLUSH,
    score: 35,
    multiplier: 4,
    timesPlayed: 0,
    lvl: 1,
  },
  [HandRanking.FULL_HOUSE]: {
    name: HandRankingNames.FULL_HOUSE,
    score: 40,
    multiplier: 4,
    timesPlayed: 0,
    lvl: 1,
  },
  [HandRanking.FOUR_OF_A_KIND]: {
    name: HandRankingNames.FOUR_OF_A_KIND,
    score: 60,
    multiplier: 7,
    timesPlayed: 0,
    lvl: 1,
  },
  [HandRanking.STRAIGHT_FLUSH]: {
    name: HandRankingNames.STRAIGHT_FLUSH,
    score: 100,
    multiplier: 8,
    timesPlayed: 0,
    lvl: 1,
  },
  [HandRanking.ROYAL_FLUSH]: {
    name: HandRankingNames.ROYAL_FLUSH,
    score: 150,
    multiplier: 9,
    timesPlayed: 0,
    lvl: 1,
  },
});

export class Game {
  _gameCroupier;

  _payoutTable = getPayoutTable();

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
    this.table.payoutTable = this._payoutTable;
    console.log(this.table);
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
    this.resetGame();
    this.getNextRound();
    this.dealCards();
  }

  dealCards() {
    this.saveState();

    this._gameCroupier.dealCards();

    this.table.hand = this._gameCroupier.getHand();

    this.game.phase = GamePhase.DEALING;
    this.game.lastAction = 'Dealt cards';
    this.croupier.shuffleCount += 1;
    this.croupier.isDealing = true;
    this.croupier.deck = this._gameCroupier.getDeck();
    this.croupier.graveyard = this._gameCroupier.getGraveyard();
    this.ui.mappedCards = this._gameCroupier.getMappedCards();

    console.log('deal cards', { ...this.player });

    this.player.handsLeft = this.game.maxHands - this.player.handsPlayed;
    this.player.discardsLeft = this.game.maxDiscards - this.player.discards;
    this.table.selectedCards = 0;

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
      this.table.hand = this._gameCroupier.getHand();
      const value = selected ? 1 : -1;
      this.table.selectedCards += value;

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
      this.table.hand = this._gameCroupier.getHand();

      if (shouldUpdateDiscard) {
        this.player.discards += 1;
        this.player.discardsLeft = this.game.maxDiscards - this.player.discards;
      }

      this.game.phase = GamePhase.DISCARDING;
      this.game.lastAction = `Discard selected cards`;

      this.croupier.graveyard = this._gameCroupier.getGraveyard();
      this.table.evaluated = null;

      this.notify();

      setTimeout(() => {
        // this.croupier.isDealing = false;
        // this.game.phase = GamePhase.HOLDING;
        this.dealCards();
        // this.notify();
      }, 300);
    }
  }

  playCards() {
    if (this.game.phase === GamePhase.HOLDING) {
      this.saveState();
      this.evaluateHand();

      if (!this.table.evaluated) {
        this.game.phase = GamePhase.HOLDING;
        this.notify();
        return;
      }

      this.player.handsPlayed += 1;

      this.game.lastAction = `Play selected cards`;
      this.game.phase = GamePhase.PLAYING;
      this.notify();

      setTimeout(() => {
        this.handlePlay();
      }, 100);
    }
  }

  handleSortBy({ sortBy }) {
    this._gameCroupier.setSortBy(sortBy);
    this._gameCroupier.sortHand();
    this.table.hand = this._gameCroupier.sortHand();
    this.notify();
  }

  handlePlay() {
    const { rank, name, handScore } = this.table.evaluated;
    const payout = this.calculatePayout(rank, handScore);

    this._payoutTable[rank - 1].timesPlayed += 1;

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

    this.table.payoutTable = this._payoutTable;

    this.table.handPayout = {
      score: 0,
      multiplier: 0,
    };

    this.game.gameHistory.push({
      round: this.game.round,
      hand: [...this.table.hand],
      rank,
      payout,
      timestamp: new Date().toISOString(),
    });

    this.notify();

    setTimeout(() => {
      if (this.player.score >= this.game.score) {
        this.croupier.isDealing = false;
        this.game.phase = GamePhase.PLAYING;
        this.table.handRank = null;
        this.player.handsPlayed = 0;
        this.player.score = 0;
        this.player.discards = 0;
        this.game.score = Math.ceil(this.game.score * 1.4);
        this.table.hand = [];
        this.game.lastAction = 'Ready for next round';
        this.croupier.deck = this._gameCroupier.resetDeck();
        this.croupier.graveyard = this._gameCroupier.getGraveyard();
        this.getNextRound();
        this.dealCards();
        return;
      }

      this.croupier.isDealing = false;
      this.game.phase = GamePhase.PLAYING;
      this.table.handRank = null;
      this.game.lastAction = 'Ready for next hand';
      this.notify();

      this.discardCards(false);

      if (this.player.handsPlayed === this.game.maxHands) {
        this.game.phase = GamePhase.GAME_OVER;
        this.game.lastAction = 'Game Over - Insufficient chips';
        this.notify();
      }
    }, 200);
  }

  evaluateHand() {
    this.saveState();

    this.table.evaluated = this._gameCroupier.evaluateHand();
    const { rank, name, handPlayed } = this.table.evaluated;
    this.game.phase = GamePhase.EVALUATING;

    if (handPlayed.length === 0) {
      this.table.evaluated = null;
      this.table.handRank = null;
      this.table.handPayout = {
        score: 0,
        multiplier: 0,
      };
      this.notify();
      return;
    }

    this.table.handRank = rank;
    this.game.lastAction = `Hand evaluated: ${name}`;
    this.table.handPayout = this._payoutTable[rank - 1];

    this.notify();
  }

  calculatePayout(rank, handScore) {
    const { score, multiplier } = this._payoutTable[rank - 1];

    return (handScore + score) * multiplier;
  }

  toggleSound() {
    this.ui.soundEnabled = !this.ui.soundEnabled;
    this.notify();
  }

  toggleAnimations() {
    this.ui.animationsEnabled = !this.ui.animationsEnabled;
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

  getNextRound() {
    this.game = {
      ...this.game,
      ...getNextRound(),
    };

    console.log(this.game);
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
    this._gameCroupier = new Croupier(gameConfig.maxHandSize);

    this._payoutTable = getPayoutTable();
    this.table.payoutTable = this._payoutTable;
    this.undoStack = [];

    resetRounds();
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
