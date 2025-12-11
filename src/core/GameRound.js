const rules = {
  scoreMultiplier: 1,
  score: 300,
};

const roundState = {
  score: 0,
  round: 0,
};

export const resetRounds = () => {
  rules.score = 300;
  rules.scoreMultiplier = 1;

  roundState.score = 0;
  roundState.round = 0;
};

export function getNextRound() {
  if (roundState.round % 3 === 1) {
    rules.score = roundState.score + 300;
    rules.scoreMultiplier = 1;
  }

  roundState.score = rules.score * rules.scoreMultiplier;
  roundState.round += 1;

  rules.scoreMultiplier += 1;

  return {
    ...roundState,
  };
}
