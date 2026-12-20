import { dispatchModifiers } from '../ModifierDispatcher.js';
import {
  resolveScoringCards,
  computeHandChips,
  computePayout,
} from '../ScoringEngine.js';
import { GamePhase } from '../state/index.js';

export class TableController {
  constructor({ state, croupier, player, notify, setPhase, applyModifierAction }) {
    this.state = state;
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
    this.croupier.setMaxHandSize(this.state.game.maxHandSize);
    this.croupier.dealCards();

    this.state.game.phase = GamePhase.DEALING;
    this.state.game.lastAction = 'Dealt cards';
    this.state.croupier.shuffleCount += 1;
    this.state.croupier.isDealing = true;
    this.state.croupier.deck = this.croupier.getDeck();
    this.state.croupier.graveyard = this.croupier.getGraveyard();
    this.state.ui.mappedCards = this.croupier.getMappedCards();
    this.state.table.handRank = null;
    this.state.table.handPayout = { score: 0, multiplier: 0 };

    this.state.player.handsLeft =
      this.state.game.maxHands - this.state.player.handsPlayed;
    this.state.player.discardsLeft =
      this.state.game.maxDiscards - this.state.player.discards;
    this.state.table.selectedCards = 0;
    this.state.table.hand = this.croupier.getHand();

    this.notify();
  }

  commitDealing() {
    if (!this.setPhase(GamePhase.HOLDING)) return;
    this.croupier.setDealtCards();
    this.state.table.hand = this.croupier.getHand();
    this.state.game.status = 'idle';
    this.notify();
  }

  toggleHoldCard({ id, selected }) {
    if (this.state.game.phase !== GamePhase.HOLDING) return;

    const selectedNow = this.croupier.getSelectedCards().length;
    if (selected && selectedNow >= this.state.game.maxPlayingHand) return;

    this.croupier.setSelectedCard(id, selected);
    this.state.table.hand = this.croupier.getHand();
    this.state.table.selectedCards = this.croupier.getSelectedCards().length;
    this.state.game.lastAction = `Toggled hold for card ${id}`;
    this.evaluateHand();
  }

  evaluateHand() {
    this.state.table.evaluated = this.croupier.evaluateHand();
    const { rank, name, handPlayed } = this.state.table.evaluated;

    if (handPlayed.length === 0) {
      this.state.table.evaluated = null;
      this.state.table.handRank = null;
      this.state.table.handPayout = { score: 0, multiplier: 0 };
      this.notify();
      return;
    }

    this.state.table.handRank = rank;
    this.state.game.lastAction = `Hand evaluated: ${name}`;
    this.state.table.handPayout = {
      ...this.state.table.payoutTable[rank],
    };
    this.notify();
  }

  handleSortBy({ sortBy }) {
    this.croupier.setSortBy(sortBy);
    this.state.table.hand = this.croupier.sortHand();
    this.notify();
  }

  discardCards(shouldUpdateDiscard = true) {
    const allowed = new Set([
      GamePhase.INITIAL,
      GamePhase.HOLDING,
      GamePhase.EVALUATING,
      GamePhase.SCORING,
    ]);

    if (!allowed.has(this.state.game.phase)) return;
    if (
      shouldUpdateDiscard &&
      this.state.player.discards >= this.state.game.maxDiscards
    ) {
      return;
    }
    if (!this.setPhase(GamePhase.DISCARDING)) return;

    this.state.game.lastAction = 'Discard selected cards';
    if (shouldUpdateDiscard) {
      this.player.recordDiscard();
    }
    this.state.table.evaluated = null;
    this.notify();
  }

  commitDiscarding() {
    this.croupier.handleDiscard();
  }

  playCards() {
    if (this.state.game.phase !== GamePhase.HOLDING) return;

    const played = this.state.table.evaluated?.handPlayed?.length ?? 0;
    if (played === 0 || played > this.state.game.maxPlayingHand) return;
    if (!this.setPhase(GamePhase.PLAYING)) return;

    this.state.game.lastAction = 'Play selected cards';
    this.player.recordPlay();
    this._handlePlay();
  }

  _handlePlay() {
    const { rank, name } = this.state.table.evaluated;
    this.state.table.hand = resolveScoringCards(
      this.state.table.hand,
      this.state.table.evaluated,
    );
    const handChips = computeHandChips(this.state.table.hand);

    this.state.table.currentChips =
      handChips + this.state.table.handPayout.score;
    this.state.table.currentMult = this.state.table.handPayout.multiplier;
    this.state.table.payoutTable[rank].timesPlayed += 1;

    this.state.game.lastPayout = computePayout(
      handChips,
      this.state.table.handPayout,
    );
    this.state.game.lastAction = `Hand played: ${name}`;
    this.notify();
  }

  commitPlaying() {
    this.state.croupier.isDealing = false;
    if (!this.setPhase(GamePhase.EVALUATING)) return;

    this.state.table.handPayout.score =
      this.state.table.currentChips;
    this._evaluateJokers();
    this.state.game.lastAction = 'Ready for evaluate';
    this.notify();
  }

  _evaluateJokers() {
    this.state.table.jokerActions = dispatchModifiers(
      'onEvaluated',
      this.state.player.jokers,
      this.state,
      (action, data) => this.applyModifierAction(action, data),
    );
  }

  commitEvaluating() {
    if (this.state.player.jokers.length) {
      if (!this.setPhase(GamePhase.JOKING)) return;
      this.state.table.jokerScoredActions = dispatchModifiers(
        'onScored',
        this.state.player.jokers,
        this.state,
        (action, data) => this.applyModifierAction(action, data),
      );
      this.notify();
    } else {
      this.commitJoking();
    }
  }

  commitJoking() {
    if (!this.setPhase(GamePhase.SCORING)) return;

    this.state.table.handPayout.score =
      this.state.table.currentChips;
    this.state.table.handPayout.multiplier =
      this.state.table.currentMult;
    this.state.game.lastPayout =
      this.state.table.handPayout.score *
      this.state.table.handPayout.multiplier;

    this.player.recordHandResult(this.state.game.lastPayout);
    this.notify();
  }
}
