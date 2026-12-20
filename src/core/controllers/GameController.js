import { dispatchModifiers } from '../ModifierDispatcher.js';
import { buildRoundReset } from '../ScoringEngine.js';
import {
  GamePhase,
  getGameState,
  getPlayerState,
  getTableState,
  getCroupierState,
  getScoreState,
  getPayoutTable,
} from '../state/index.js';

export class GameController {
  constructor({
    state,
    roundManager,
    shopManager,
    croupier,
    table,
    player,
    shop,
    notify,
    emit,
    setPhase,
    applyModifierAction,
  }) {
    this.state = state;
    this.roundManager = roundManager;
    this.shopManager = shopManager;
    this.croupier = croupier;
    this.table = table;
    this.player = player;
    this.shop = shop;
    this.notify = notify;
    this.emit = emit;
    this.setPhase = setPhase;
    this.applyModifierAction = applyModifierAction;
  }

  resetGame({ notify = true } = {}) {
    this.state.game = getGameState();
    this.state.player = getPlayerState();
    this.state.table = getTableState();
    this.state.croupier = getCroupierState();
    this.state.score = getScoreState();

    this.state.game.lastAction = 'Game reset';
    this.state.table.payoutTable = getPayoutTable();
    this.state.croupier.deck = this.croupier.resetDeck();
    this.state.croupier.graveyard = this.croupier.getGraveyard();
    this.state.croupier.deck = this.croupier.getDeck();
    this.shopManager.reset();
    this.roundManager.reset();

    if (notify) this.notify();
  }

  startGame() {
    this.resetGame({ notify: false });
    this.prepareNextRound();
  }

  prepareNextRound() {
    const roundData = this.roundManager.next();
    if (roundData.score === Number.POSITIVE_INFINITY) {
      this.emit('scoreOverflow', { round: roundData.round });
    }

    Object.assign(this.state.game, {
      status: 'round-start',
      ...roundData,
    });
    this.table.dealCards();
  }

  startNextRound() {
    const { playerReset, tableReset, gameReset } = buildRoundReset();
    Object.assign(this.state.player, playerReset);
    Object.assign(this.state.table, tableReset);
    Object.assign(this.state.game, gameReset);

    this.state.croupier.deck = this.croupier.resetDeck();
    this.state.croupier.graveyard = this.croupier.getGraveyard();
    this.prepareNextRound();
  }

  commitScoring() {
    this.state.table.handPayout = { score: 0, multiplier: 0 };
    this.state.game.lastPayout = 0;
    this.state.table.currentChips = 0;
    this.state.table.currentMult = 0;
    this.state.table.jokerScores = [];

    if (this.state.player.score >= this.state.game.score) {
      this.state.croupier.isDealing = false;
      if (!this.setPhase(GamePhase.SHOPPING)) return;
      this.state.game.lastAction = 'Ready for next round';

      dispatchModifiers(
        'onRoundEnd',
        this.state.player.jokers,
        this.state,
        (action, data) => this.applyModifierAction(action, data),
      );

      this.player.addRoundPayout();
      this.shop.prepare();
      this.emit('roundWon', { modal: 'next-round', tab: 'score' });
      return;
    }

    if (
      this.state.player.handsPlayed === this.state.game.maxHands
    ) {
      if (!this.setPhase(GamePhase.GAME_OVER)) return;
      this.state.game.lastAction = 'Game Over - Insufficient chips';
      this.player.addRoundPayout();
      this.emit('gameOver', { modal: 'game-over' });
      return;
    }

    this.table.discardCards(false);
  }
}
