import { dispatchModifiers } from '../ModifierDispatcher.js';
import {
  resolveScoringCards,
  computeHandChips,
  computePayout,
} from '../ScoringEngine.js';
import { GamePhase } from '../state/index.js';

export class TableController {
  constructor({
    game,
    playerState,
    table,
    croupierState,
    ui,
    modifierContext,
    croupier,
    player,
    notify,
    setPhase,
    applyModifierAction,
  }) {
    this.game = game;
    this.playerState = playerState;
    this.table = table;
    this.croupierState = croupierState;
    this.ui = ui;
    this.modifierContext = modifierContext;
    this.croupier = croupier;
    this.player = player;
    this.notify = notify;
    this.setPhase = setPhase;
    this.applyModifierAction = applyModifierAction;
  }

  shuffle() {
    this.croupier.shuffle();
  }

  dealCards() {
    this.croupier.setMaxHandSize(this.game.maxHandSize);
    this.croupier.dealCards();

    this.game.phase = GamePhase.DEALING;
    this.game.lastAction = 'Dealt cards';
    this.croupierState.shuffleCount += 1;
    this.croupierState.isDealing = true;
    this.croupierState.deck = this.croupier.getDeck();
    this.croupierState.graveyard = this.croupier.getGraveyard();
    this.ui.mappedCards = this.croupier.getMappedCards();
    this.table.handRank = null;
    this.table.handPayout = { score: 0, multiplier: 0 };

    this.playerState.handsLeft =
      this.game.maxHands - this.playerState.handsPlayed;
    this.playerState.discardsLeft =
      this.game.maxDiscards - this.playerState.discards;
    this.table.selectedCards = 0;
    this.table.hand = this.croupier.getHand();

    this.notify();
  }

  commitDealing() {
    if (!this.setPhase(GamePhase.HOLDING)) return;
    this.croupier.setDealtCards();
    this.table.hand = this.croupier.getHand();
    this.game.status = 'idle';
    this.notify();
  }

  toggleHoldCard({ id, selected }) {
    if (this.game.phase !== GamePhase.HOLDING) return;

    const selectedNow = this.croupier.getSelectedCards().length;
    if (selected && selectedNow >= this.game.maxPlayingHand) return;

    this.croupier.setSelectedCard(id, selected);
    this.table.hand = this.croupier.getHand();
    this.table.selectedCards = this.croupier.getSelectedCards().length;
    this.game.lastAction = `Toggled hold for card ${id}`;
    this.evaluateHand();
  }

  evaluateHand() {
    this.table.evaluated = this.croupier.evaluateHand();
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
    this.table.handPayout = {
      ...this.table.payoutTable[rank],
    };
    this.notify();
  }

  handleSortBy({ sortBy }) {
    this.croupier.setSortBy(sortBy);
    this.table.hand = this.croupier.sortHand();
    this.notify();
  }

  discardCards(shouldUpdateDiscard = true) {
    const allowed = new Set([
      GamePhase.INITIAL,
      GamePhase.HOLDING,
      GamePhase.EVALUATING,
      GamePhase.SCORING,
    ]);

    if (!allowed.has(this.game.phase)) return;
    if (
      shouldUpdateDiscard &&
      this.playerState.discards >= this.game.maxDiscards
    ) {
      return;
    }
    if (!this.setPhase(GamePhase.DISCARDING)) return;

    this.game.lastAction = 'Discard selected cards';
    if (shouldUpdateDiscard) {
      this.player.recordDiscard();
    }
    this.table.evaluated = null;
    this.notify();
  }

  commitDiscarding() {
    this.croupier.handleDiscard();
  }

  playCards() {
    if (this.game.phase !== GamePhase.HOLDING) return;

    const played = this.table.evaluated?.handPlayed?.length ?? 0;
    if (played === 0 || played > this.game.maxPlayingHand) return;
    if (!this.setPhase(GamePhase.PLAYING)) return;

    this.game.lastAction = 'Play selected cards';
    this.player.recordPlay();
    this._handlePlay();
  }

  _handlePlay() {
    const { rank, name } = this.table.evaluated;
    this.table.hand = resolveScoringCards(
      this.table.hand,
      this.table.evaluated,
    );
    const handChips = computeHandChips(this.table.hand);

    this.table.currentChips =
      handChips + this.table.handPayout.score;
    this.table.currentMult = this.table.handPayout.multiplier;
    this.table.payoutTable[rank].timesPlayed += 1;

    this.game.lastPayout = computePayout(
      handChips,
      this.table.handPayout,
    );
    this.game.lastAction = `Hand played: ${name}`;
    this.notify();
  }

  commitPlaying() {
    this.croupierState.isDealing = false;
    if (!this.setPhase(GamePhase.EVALUATING)) return;

    this.table.handPayout.score = this.table.currentChips;
    this._evaluateJokers();
    this.game.lastAction = 'Ready for evaluate';
    this.notify();
  }

  _evaluateJokers() {
    this.table.jokerActions = dispatchModifiers(
      'onEvaluated',
      this.playerState.jokers,
      this.modifierContext,
      (action, data) => this.applyModifierAction(action, data),
    );
  }

  commitEvaluating() {
    if (this.playerState.jokers.length) {
      if (!this.setPhase(GamePhase.JOKING)) return;
      this.table.jokerScoredActions = dispatchModifiers(
        'onScored',
        this.playerState.jokers,
        this.modifierContext,
        (action, data) => this.applyModifierAction(action, data),
      );
      this.notify();
    } else {
      this.commitJoking();
    }
  }

  commitJoking() {
    if (!this.setPhase(GamePhase.SCORING)) return;

    this.table.handPayout.score = this.table.currentChips;
    this.table.handPayout.multiplier = this.table.currentMult;
    this.game.lastPayout =
      this.table.handPayout.score * this.table.handPayout.multiplier;

    this.player.recordHandResult(this.game.lastPayout);
    this.notify();
  }
}
