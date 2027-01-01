const SCALES = [1, 1.5, 2];
// score curve: https://www.desmos.com/calculator/rlvef810pn
const BASE_SCORES = [300, 800, 2000, 5000, 11000, 20000, 35000, 50000];

/**
 * RoundManager encapsulates all round-progression state as an instance,
 * eliminating the previous module-level mutable singletons.
 * One instance per game — reset via reset() or by creating a new instance.
 */
export class RoundManager {
  _scoreMultiplier = 0;

  _shopLvl = 0;

  _chips = 3;

  _baseScore = 0;

  _round = 0;

  reset() {
    this._scoreMultiplier = 0;
    this._shopLvl = 0;
    this._chips = 3;
    this._baseScore = 0;
    this._round = 0;
  }

  restore(round) {
    this.reset();
    const safeRound =
      Number.isInteger(round) && round > 0 ? Math.min(round, 100000) : 1;
    for (let i = 1; i < safeRound; i += 1) {
      this.next();
    }
  }

  /**
   * Advances to the next round and returns the round descriptor.
   * @returns {{ score: number, round: number, shopLvl: number, chips: number }}
   */
  next() {
    if (this._round > 0) {
      if (this._round % 3 === 0) {
        this._scoreMultiplier = 0;
        this._baseScore += 1;
      }

      if (this._round % 7 === 0) {
        this._shopLvl += 1;
      }

      if (this._round % 10 === 0 && this._chips < 7) {
        this._chips += 1;
      }
    }

    const scale = SCALES[this._scoreMultiplier];
    let score = BASE_SCORES[this._baseScore] * scale;

    if (Number.isNaN(score)) {
      const curr = Math.round(this._baseScore) - 7;
      const growth = 1 + 0.2 * curr;
      const amount = Math.floor(
        BASE_SCORES[BASE_SCORES.length - 1] *
          (1.6 + (0.75 * curr) ** growth) ** curr,
      );
      const total =
        amount - (amount % 10 ** Math.floor(Math.log10(amount) - 1));
      score = Math.ceil(total * scale);

      if (Number.isNaN(score)) {
        // Score overflow — use Infinity so the game can handle it gracefully
        // without blocking via alert(). The provider may show a PDS.ask toast.
        score = Number.POSITIVE_INFINITY;
      }
    }

    this._round += 1;
    this._scoreMultiplier += 1;

    return {
      score,
      round: this._round,
      shopLvl: this._shopLvl,
      chips: this._chips,
    };
  }
}
