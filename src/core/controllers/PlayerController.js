import { buildRoundScores } from '../ScoringEngine.js';

export class PlayerController {
  constructor({ game, player, table, score }) {
    this.game = game;
    this.player = player;
    this.table = table;
    this.score = score;
  }

  recordDiscard() {
    this.player.discards += 1;
    this.player.discardsLeft =
      this.game.maxDiscards - this.player.discards;
    this.player.discardsCount += 1;
  }

  recordPlay() {
    this.player.handsPlayed += 1;
    this.player.playedCount += 1;
  }

  recordHandResult(payout) {
    this.player.score += payout;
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
      this.player,
    );
    this.game.roundScores = roundScores;
    this.game.totalPayout = totalPayout;
    this.player.chips += totalPayout;
  }

  spend(chips) {
    if (chips > this.player.chips) return false;
    this.player.chips -= chips;
    return true;
  }

  refund(chips) {
    this.player.chips += chips;
  }
}
