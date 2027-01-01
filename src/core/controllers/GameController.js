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
    game,
    playerState,
    tableState,
    croupierState,
    score,
    modifierContext,
    roundManager,
    shopManager,
    croupier,
    table,
    playerCtl,
    shop,
    notify,
    emit,
    setPhase,
    applyModifierAction,
  }) {
    this.game = game;
    this.playerState = playerState;
    this.tableState = tableState;
    this.croupierState = croupierState;
    this.score = score;
    this.modifierContext = modifierContext;
    this.roundManager = roundManager;
    this.shopManager = shopManager;
    this.croupier = croupier;
    this.table = table;
    this.playerCtl = playerCtl;
    this.shop = shop;
    this.notify = notify;
    this.emit = emit;
    this.setPhase = setPhase;
    this.applyModifierAction = applyModifierAction;
  }

  resetGame({ notify = true } = {}) {
    Object.assign(this.game, getGameState());
    Object.assign(this.playerState, getPlayerState());
    Object.assign(this.tableState, getTableState());
    Object.assign(this.croupierState, getCroupierState());
    Object.assign(this.score, getScoreState());

    this.game.lastAction = 'Game reset';
    this.tableState.payoutTable = getPayoutTable();
    this.croupier.setMaxHandSize(this.game.maxHandSize);
    this.croupierState.deck = this.croupier.resetDeck();
    this.croupierState.graveyard = this.croupier.getGraveyard();
    this.roundManager.reset();
    this.shopManager.reset();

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

    Object.assign(this.game, {
      status: 'round-start',
      round: roundData.round,
      shopLvl: roundData.shopLvl,
      chips: roundData.chips,
      targetScore: roundData.score,
    });
    this.table.dealCards();
  }

  startNextRound() {
    const { playerReset, tableReset, gameReset } = buildRoundReset();
    Object.assign(this.playerState, playerReset);
    Object.assign(this.tableState, tableReset);
    Object.assign(this.game, gameReset);

    this.croupierState.deck = this.croupier.resetDeck();
    this.croupierState.graveyard = this.croupier.getGraveyard();
    this.prepareNextRound();
  }

  commitScoring() {
    this.tableState.handPayout = { score: 0, multiplier: 0 };
    this.game.lastPayout = 0;
    this.tableState.currentChips = 0;
    this.tableState.currentMult = 0;
    this.tableState.jokerScores = [];

    if (this.playerState.roundScore >= this.game.targetScore) {
      this.croupierState.isDealing = false;
      if (!this.setPhase(GamePhase.SHOPPING)) return;
      this.game.lastAction = 'Ready for next round';

      dispatchModifiers(
        'onRoundEnd',
        this.playerState.jokers,
        this.modifierContext,
        this.applyModifierAction,
      );

      this.playerCtl.addRoundPayout();
      this.shop.prepare();
      this.emit('roundWon', { modal: 'next-round', tab: 'score' });
      return;
    }

    if (this.playerState.handsPlayed >= this.game.maxHands) {
      if (!this.setPhase(GamePhase.GAME_OVER)) return;
      this.game.lastAction = 'Game Over - Insufficient chips';
      this.emit('gameOver', { modal: 'game-over' });
      return;
    }

    this.table.discardCards(false);
  }
}
