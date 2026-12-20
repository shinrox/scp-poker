import { buildRoundScores } from '../ScoringEngine.js';

export class PlayerController {
  constructor({ state, notify }) {
    this.state = state;
    this.notify = notify;
  }

  recordDiscard() {
    const { player, game } = this.state;
    player.discards += 1;
    player.discardsLeft = game.maxDiscards - player.discards;
    player.discardsCount += 1;
  }

  recordPlay() {
    this.state.player.handsPlayed += 1;
    this.state.player.playedCount += 1;
  }

  recordHandResult(payout) {
    const { player, score, game, table } = this.state;
    player.score += payout;
    player.winnings = payout;

    if (payout > 0) {
      score.totalWins += 1;
      score.currentStreak += 1;
      score.bestStreak = Math.max(score.bestStreak, score.currentStreak);
      score.highestWin = Math.max(score.highestWin, payout);
    } else {
      score.totalLosses += 1;
      score.currentStreak = 0;
    }

    game.gameHistory.push({
      round: game.round,
      hand: [...table.hand],
      rank: table.handRank,
      payout,
      timestamp: new Date().toISOString(),
    });
  }

  addRoundPayout() {
    const { roundScores, totalPayout } = buildRoundScores(
      this.state.game,
      this.state.player,
    );
    this.state.game.roundScores = roundScores;
    this.state.game.totalPayout = totalPayout;
    this.state.player.chips += totalPayout;
  }

  spend(chips) {
    if (chips > this.state.player.chips) return false;
    this.state.player.chips -= chips;
    return true;
  }

  refund(chips) {
    this.state.player.chips += chips;
  }
}
