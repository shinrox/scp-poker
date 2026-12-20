import { buildRoundScores } from '../ScoringEngine.js';

export class PlayerController {
  constructor({ game, playerState, table, score }) {
    this.game = game;
    this.playerState = playerState;
    this.table = table;
    this.score = score;
  }

  recordDiscard() {
    this.playerState.discards += 1;
    this.playerState.discardsLeft =
      this.game.maxDiscards - this.playerState.discards;
    this.playerState.discardsCount += 1;
  }

  recordPlay() {
    this.playerState.handsPlayed += 1;
    this.playerState.playedCount += 1;
  }

  recordHandResult(payout) {
    this.playerState.score += payout;
    this.playerState.winnings = payout;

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

    this.game.gameHistory.push({
      round: this.game.round,
      hand: [...this.table.hand],
      rank: this.table.handRank,
      payout,
      timestamp: new Date().toISOString(),
    });
  }

  addRoundPayout() {
    const { roundScores, totalPayout } = buildRoundScores(
      this.game,
      this.playerState,
    );
    this.game.roundScores = roundScores;
    this.game.totalPayout = totalPayout;
    this.playerState.chips += totalPayout;
  }

  spend(chips) {
    if (chips > this.playerState.chips) return false;
    this.playerState.chips -= chips;
    return true;
  }

  refund(chips) {
    this.playerState.chips += chips;
  }
}
