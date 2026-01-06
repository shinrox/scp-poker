const scales = [1, 1.5, 2];
//   https://www.desmos.com/calculator/rlvef810pn
const baseScores = [300, 800, 2000, 5000, 11000, 20000, 35000, 50000];

const rules = {
  scoreMultiplier: 0,
  shopLvl: 0,
  chips: 3,
  baseScore: 0,
};

const state = {
  score: 0,
  round: 0,
  shopLvl: 0,
  chips: 0,
};

export const resetRounds = () => {
  rules.scoreMultiplier = 0;
  rules.shopLvl = 0;
  rules.chips = 3;
  rules.baseScore = 0;

  state.score = 0;
  state.round = 0;
  state.shopLvl = 0;
  state.chips = 0;
};

export function getNextRound() {
  if (state.round) {
    if (state.round % 3 === 0) {
      rules.scoreMultiplier = 0;
      rules.baseScore += 1;
    }

    if (state.round % 7 === 0) {
      rules.shopLvl += 1;
    }

    if (state.round % 10 === 0 && rules.chips < 7) {
      state.chips += 1;
    }
  }

  const scale = scales[rules.scoreMultiplier];
  state.score = baseScores[rules.baseScore] * scale;

  if (isNaN(state.score)) {
    const curr = Math.round(rules.baseScore) - 7;
    const growth = 1 + 0.2 * curr;
    const amount = Math.floor(
      baseScores[baseScores.length - 1] *
        (1.6 + (0.75 * curr) ** growth) ** curr,
    );
    const total = amount - (amount % 10 ** Math.floor(Math.log10(amount) - 1));
    state.score = Math.ceil(total * scale);

    if (isNaN(state.score)) {
      alert("You've reached a score too high to calculate!");
      state.score = Number.POSITIVE_INFINITY;
    }
  }

  state.round += 1;
  state.shopLvl = rules.shopLvl;
  state.chips = rules.chips;
  rules.scoreMultiplier += 1;

  return {
    ...state,
  };
}
