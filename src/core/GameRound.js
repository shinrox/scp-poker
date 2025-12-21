const rules = {
  scoreMultiplier: 1,
  score: 300,
  chips: 3,
};

const roundState = {
  score: 0,
  round: 0,
  chips: 0,
};

export const resetRounds = () => {
  rules.score = 300;
  rules.scoreMultiplier = 1;
  rules.chips = 3;

  roundState.score = 0;
  roundState.round = 0;
  roundState.chips = 0;
};

export function getNextRound() {
  if (roundState.round) {
    if (roundState.round % 3 === 0) {
      rules.score = roundState.score + 300;
      rules.scoreMultiplier = 1;
    }

    if (roundState.round % 5 === 0 && rules.chips < 7) {
      rules.chips += 1;
    }
  }

  roundState.score = rules.score * rules.scoreMultiplier;
  roundState.round += 1;
  roundState.chips = rules.chips;

  rules.scoreMultiplier += 1;

  return {
    ...roundState,
  };
}
