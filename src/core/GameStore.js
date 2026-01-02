import { getJokers, getVouchers } from './Shop.js';
import Croupier from './Croupier.js';
import { getNextRound, resetRounds } from './GameRound.js';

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
  getPayoutTable,
} from './state/index.js';

export class Game {
  _gameCroupier;

  _provider;

  constructor(provider) {
    this._provider = provider;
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
    this.table.payoutTable = getPayoutTable();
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
    this.prepareNextRound();
  }

  commit(ev) {
    const { phase, action } = ev.detail;

    const method = phase.charAt(0).toUpperCase() + phase.slice(1);
    const fn = this[`${action}${method}`];

    if (fn) {
      fn.call(this, ev);
    }
  }

  dealCards() {
    this.saveState();
    const shouldCommit = this.croupier.deck.length <= 0;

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
    this.table.handPayout = {
      score: 0,
      multiplier: 0,
    };

    this.player.handsLeft = this.game.maxHands - this.player.handsPlayed;
    this.player.discardsLeft = this.game.maxDiscards - this.player.discards;
    this.table.selectedCards = 0;
    this.table.hand = this._gameCroupier.getHand();

    if (shouldCommit) {
      this.commitDealing();
      return;
    }

    this.notify();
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

      this.notify();
    }
  }

  discardCards(shouldUpdateDiscard = true) {
    if (
      this.game.phase === GamePhase.HOLDING ||
      this.game.phase === GamePhase.EVALUATING ||
      this.game.phase === GamePhase.SCORING
    ) {
      if (
        shouldUpdateDiscard &&
        this.player.discards >= this.game.maxDiscards
      ) {
        return;
      }

      this.game.phase = GamePhase.DISCARDING;
      this.game.lastAction = `Discard selected cards`;

      this.saveState();

      if (shouldUpdateDiscard) {
        this.player.discards += 1;
        this.player.discardsLeft = this.game.maxDiscards - this.player.discards;
      }

      this.table.evaluated = null;

      this.notify();
    }
  }

  commitDiscarding() {
    this._gameCroupier.handleDiscard();
    this.dealCards();
  }

  handleSortBy({ sortBy }) {
    this._gameCroupier.setSortBy(sortBy);
    this._gameCroupier.sortHand();
    this.table.hand = this._gameCroupier.sortHand();
    this.notify();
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
      this.handlePlay();
    }
  }

  handlePlay() {
    const { rank, name } = this.table.evaluated;

    this.setScoringCards();

    const handScore = this.table.hand
      .filter(item => item.scoring)
      .reduce((acc, card) => {
        const result = acc + card.chips;
        return result;
      }, 0);

    const { score, multiplier } = this.table.handPayout;
    this.table.currentChips = handScore + score;
    this.table.currentMult = multiplier;

    this.table.payoutTable[rank].timesPlayed += 1;

    const payout = this.calculatePayout(handScore);

    this.player.winnings = payout;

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
    this.game.lastAction = `Hand played: ${name}`;

    this.game.gameHistory.push({
      round: this.game.round,
      hand: [...this.table.hand],
      rank,
      payout,
      timestamp: new Date().toISOString(),
    });

    this.notify();
  }

  commitDealing() {
    this.game.phase = GamePhase.HOLDING;
    this._gameCroupier.setDealtCards();
    this.table.hand = this._gameCroupier.getHand();
    this.game.status = 'idle';
    this.notify();
  }

  commitPlaying() {
    this.croupier.isDealing = false;
    this.game.phase = GamePhase.EVALUATING;

    this.table.handPayout.score = this.table.currentChips;
    this.evaluateJokers();

    this.game.lastAction = 'Ready for evaluate';
    this.notify();
  }

  setScoringCards() {
    const hands = {
      [HandRanking.HIGH_CARD]: hand => hand.find(item => item.length === 1),
      [HandRanking.ONE_PAIR]: hand => hand.filter(item => item.length === 2),
      [HandRanking.TWO_PAIR]: hand =>
        hand.filter(item => item.length === 2).slice(0, 2),
      [HandRanking.THREE_OF_A_KIND]: hand =>
        hand.filter(item => item.length === 3),
      [HandRanking.STRAIGHT]: hand => hand.filter(item => item.length === 1),
      [HandRanking.FLUSH]: hand => hand.filter(item => item.length === 1),
      [HandRanking.FULL_HOUSE]: hand => hand.filter(item => item.length > 1),
      [HandRanking.FOUR_OF_A_KIND]: hand =>
        hand.filter(item => item.length === 4),
      [HandRanking.STRAIGHT_FLUSH]: hand =>
        hand.filter(item => item.length === 1),
      [HandRanking.ROYAL_FLUSH]: hand => hand.filter(item => item.length === 1),
    };

    const { rank, values } = this.table.evaluated;

    const scoringCards = hands[rank](values).flat();

    this.table.hand = this.table.hand.map(card => ({
      ...card,
      scoring: !!scoringCards.find(
        item => item.suit === card.suit && item.value === card.label,
      ),
    }));
  }

  evaluateJokers() {
    const actionsTook = this.handleActions('onEvaluated', this.player.jokers);

    console.log('evaluate jokers', actionsTook);
    this.table.jokerActions = actionsTook;
  }

  onScoredJokers() {
    const actionsTook = this.handleActions('onScored', this.player.jokers);

    console.log('scored jokers', actionsTook);
    this.table.jokerScoredActions = actionsTook;
  }

  commitEvaluating() {
    this.game.phase = GamePhase.JOKING;
    this.onScoredJokers();
    this.notify();
  }

  commitJoking() {
    this.game.phase = GamePhase.SCORING;

    this.table.handPayout.score = this.table.currentChips;
    this.table.handPayout.multiplier = this.table.currentMult;
    this.game.lastPayout =
      this.table.handPayout.score * this.table.handPayout.multiplier;

    this.player.score += this.game.lastPayout;

    this.notify();
  }

  commitScoring() {
    this.table.handPayout = {
      score: 0,
      multiplier: 0,
    };

    this.game.lastPayout = 0;

    this.table.currentChips = 0;
    this.table.currentMult = 0;

    this.table.jokerScores = [];

    if (this.player.score >= this.game.score) {
      this.croupier.isDealing = false;
      this.game.phase = GamePhase.SHOPPING;

      this.game.lastAction = 'Ready for next round';

      this.handleActions('onRoundEnd', this.player.jokers);

      this.updateGameScores();
      this.prepareShop();

      this.notify();
      this._provider.showModal({
        detail: { modal: 'next-round', tab: 'score' },
      });
      return;
    }

    if (this.player.handsPlayed === this.game.maxHands) {
      this.game.phase = GamePhase.GAME_OVER;
      this.game.lastAction = 'Game Over - Insufficient chips';
      this.notify();
      return;
    }

    this.discardCards(false);
  }

  updateGameScores() {
    const handsLeft = Math.max(0, this.game.maxHands - this.player.handsPlayed);
    const noDiscardUsed = !this.player.discards;

    const scores = [
      {
        label: `
          <div class="score__round">
            <span>score at least</span>
            <b><pds-icon sprite="/src/icons/scp-icons.svg" icon="poker-chip-fill"></pds-icon> ${this.game.score}</b>

          </div>
        `,
        chips: this.game.chips,
      },
      {
        label: `<b>${handsLeft}</b> hands left [$1 per hand]`,
        chips: Math.max(0, this.game.maxHands - this.player.handsPlayed),
      },
    ];

    if (noDiscardUsed) {
      scores.push({
        label: 'no discard used',
        chips: 2,
      });
    }

    this.game.roundScores = scores;
    this.game.totalPayout = scores.reduce((acc, crr) => acc + crr.chips, 0);
    this.player.chips += this.game.totalPayout;
    this.notify();
  }

  startNextRound() {
    this.game.totalPayout = 0;
    this.player.handsPlayed = 0;
    this.player.score = 0;
    this.player.discards = 0;
    this.table.hand = [];
    this.croupier.deck = this._gameCroupier.resetDeck();
    this.croupier.graveyard = this._gameCroupier.getGraveyard();
    this.prepareNextRound();
  }

  evaluateHand() {
    this.saveState();

    this.table.evaluated = this._gameCroupier.evaluateHand();
    const { rank, name, handPlayed } = this.table.evaluated;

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
    this.table.handPayout = { ...this.table.payoutTable[rank] };

    this.notify();
  }

  calculatePayout(handScore) {
    const { score, multiplier } = this.table.handPayout;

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

  prepareNextRound() {
    this.game = {
      ...this.game,
      status: 'round-start',
      ...getNextRound(),
    };

    this.dealCards();
  }

  handleActions(actionName, jokers) {
    const executedActions = [];

    jokers.forEach(item => {
      const gameAction = item[actionName];
      const result = gameAction && gameAction.call(item, this);

      if (result) {
        const { action, ...data } = result;
        const fn = this[action];
        if (fn) {
          executedActions.push(data);
          fn.call(this, data);
        }
      }
    });

    return executedActions;
  }

  prepareShop() {
    this.game.jokers = getJokers(this.game);

    this.handleActions('onPicked', this.game.jokers);
    this.game.vouchers = getVouchers(this.game);
  }

  handleBuy(ev) {
    const { type, uuid } = ev.detail;
    const fields = {
      jokers: 'maxPlayerJokers',
      consumables: 'maxPlayerConsumables',
    };

    if (this.player[type].length >= this.game[fields[type]]) {
      return;
    }

    const shelfItem = this.game[type].find(item => item.uuid === uuid);

    const onBuy = shelfItem.onBuy && shelfItem.onBuy(this);

    if (onBuy) {
      this.update(onBuy);
    }

    this.player.chips -= shelfItem.price;
    this.player[type].push(shelfItem);
    this.notify();
  }

  handleSell(ev) {
    const { type, uuid } = ev.detail;

    const playerItemIdx = this.player[type].findIndex(
      item => item.uuid === uuid,
    );

    const playerItem = this.player[type][playerItemIdx];

    const onSell = playerItem.onSell && playerItem.onSell(this);

    this.player[type].splice(playerItemIdx, 1);

    if (onSell) {
      this.update(onSell);
    }

    this.player.chips += playerItem.price;
    this.notify();
  }

  update({ base, data }) {
    console.log('update', this, base, data);
    this[base] = {
      ...this[base],
      ...data,
    };
  }

  updateCards({ data }) {
    console.log('update', this, data);
    this._gameCroupier.increaseCardChips(data.chips);
  }

  resetGame() {
    this.player = { ...PlayerState };
    this.game = { ...GameState };
    this.table = { ...TableState };

    this.croupier = { ...CroupierState };
    this.score = { ...ScoreState };

    this.game.phase = GamePhase.HOLDING;
    this.game.lastAction = 'Game reset';
    // this._gameCroupier = new Croupier(gameConfig.maxHandSize);
    this._gameCroupier.resetDeck();
    this.croupier.deck = this._gameCroupier.getDeck();

    this.table.payoutTable = getPayoutTable();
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
