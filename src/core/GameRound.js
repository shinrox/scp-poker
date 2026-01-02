const rules = {
  scoreMultiplier: 1,
  score: 300,
  shopLvl: 0,
  chips: 3,
};

const state = {
  score: 0,
  round: 0,
  shopLvl: 0,
  chips: 0,
};

export const resetRounds = () => {
  rules.score = 300;
  rules.scoreMultiplier = 1;
  rules.shopLvl = 0;
  rules.shopLvl = 3;

  state.score = 0;
  state.round = 0;
  state.shopLvl = 0;
  rules.shopLvl = 0;
};

export function getNextRound() {
  if (state.round) {
    if (state.round % 3 === 0) {
      rules.score = state.score + 300;
      rules.scoreMultiplier = 1;
    }

    if (state.round % 7 === 0) {
      rules.shopLvl += 1;
    }

    if (state.round % 10 === 0 && rules.chips < 7) {
      state.chips += 1;
    }
  }

  state.score = rules.score * rules.scoreMultiplier;
  state.round += 1;
  state.shopLvl = rules.shopLvl;
  state.chips = rules.chips;
  rules.scoreMultiplier += 1;

  return {
    ...state,
  };
}
