export const HandRanking = {
  HIGH_CARD: 0,
  ONE_PAIR: 1,
  TWO_PAIR: 2,
  THREE_OF_A_KIND: 3,
  STRAIGHT: 4,
  FLUSH: 5,
  FULL_HOUSE: 6,
  FOUR_OF_A_KIND: 7,
  STRAIGHT_FLUSH: 8,
  ROYAL_FLUSH: 9,
};

export const HandRankingNames = {
  HIGH_CARD: 'High Card',
  ONE_PAIR: 'One Pair',
  TWO_PAIR: 'Two Pairs',
  THREE_OF_A_KIND: 'Three of a Kind',
  STRAIGHT: 'Straight',
  FLUSH: 'Flush',
  FULL_HOUSE: 'Full House',
  FOUR_OF_A_KIND: 'Four of a Kind',
  STRAIGHT_FLUSH: 'Straight Flush',
  ROYAL_FLUSH: 'Royal Straight Flush',
};

export const GamePhase = {
  INITIAL: 'initial',
  DEALING: 'dealing',
  HOLDING: 'holding',
  DISCARDING: 'discarding',
  EVALUATING: 'evaluating',
  SCORING: 'scoring',
  PLAYING: 'playing',
  SHOPPING: 'shopping',
  GAME_OVER: 'game_over',
};

export const GameState = {
  phase: GamePhase.INITIAL,
  round: 1,
  chips: 0,
  lastAction: null,
  lastPayout: 0,
  gameHistory: [],
  maxHandSize: 7,
  maxHands: 4,
  maxPlayingHand: 5,
  maxDiscards: 10,
  roundScores: [],
};

export const PlayerState = {
  id: 'player_1',
  name: 'Player',
  chips: 0,
  winnings: 0,
  actions: [],
  isActive: true,
  discards: 0,
  handsPlayed: 0,
  handsLeft: 0,
  discardsLeft: 0,
  score: 0,
};

export const TableState = {
  id: 'table_1',
  name: 'Main Table',
  evaluated: {},
  hand: [],
  history: [],
  handRank: null,
  selectedCards: 0,
  payoutTable: {},
  handPayout: {
    score: 0,
    multiplier: 0,
  },
};

export const CroupierState = {
  id: 'croupier_1',
  name: 'Croupier',
  deck: [],
  isDealing: false,
  dealSpeed: 'normal',
  shuffleCount: 0,
  graveyard: [],
  deckSize: 52,
};

export const ScoreState = {
  totalWins: 0,
  totalLosses: 0,
  highestWin: 0,
  currentStreak: 0,
  bestStreak: 0,
};

export const UIState = {
  theme: 'classic',
  notifications: [],
  loading: false,
  soundEnabled: true,
  animationsEnabled: true,
  cardSize: 'medium',
  showHints: true,
  showStats: false,
  activeModal: null,
  activeModalTab: '',
  mappedCards: {},
};

export const roundsConfig = [
  { score: 300, playedHands: [] },
  { score: 600, playedHands: [] },
  { score: 900, playedHands: [] },
  { score: 1900, playedHands: [] },
];

export const matchesConfig = [
  { rounds: roundsConfig },
  {
    rounds: roundsConfig.map(item => ({ ...item, score: item.score * 4 })),
  },
  {
    rounds: roundsConfig.map(item => ({ ...item, score: item.score * 8 })),
  },
];

export const gameConfig = {
  maxRounds: 5,
  maxHands: 5,
  maxHandSize: 7,
  maxPlayingHand: 5,
  maxDiscards: 5,
  matches: matchesConfig,
};
