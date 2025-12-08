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

export const GamePhase = {
  INITIAL: 'initial',
  DEALING: 'dealing',
  HOLDING: 'holding',
  DRAWING: 'drawing',
  DISCARDING: 'discarding',
  EVALUATING: 'evaluating',
  PLAYING: 'playing',
  SHOWDOWN: 'showdown',
  GAME_OVER: 'game_over',
};

export const GameState = {
  phase: GamePhase.INITIAL,
  round: 1,
  pot: 0,
  deck: [],
  discardPile: [],
  lastAction: null,
  lastPayout: 0,
  gameHistory: [],
  maxHandSize: 7,
  maxRounds: 5,
  maxHands: 5,
  maxPlayingHand: 5,
  maxDiscards: 5,
  score: 1000,
};

export const PlayerState = {
  id: 'player_1',
  name: 'Player',
  chips: 1000,
  hand: [],
  winnings: 0,
  actions: [],
  handRank: null,
  isActive: true,
  discards: 0,
  handsPlayed: 0,
  score: 0,
  evaluated: {},
};

export const TableState = {
  id: 'table_1',
  name: 'Main Table',
  history: [],
  currentPlayers: 1,
  maxPlayers: 6,
  communityCards: [],
  potHistory: [],
};

export const CroupierState = {
  id: 'croupier_1',
  name: 'Croupier',
  hand: [],
  deck: [],
  isDealing: false,
  dealSpeed: 'normal',
  shuffleCount: 0,
  discardPile: [],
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
};

export const roundsConfig = [
  { score: 300, playedHands: [], currScore: 0 },
  { score: 600, playedHands: [], currScore: 0 },
  { score: 900, playedHands: [], currScore: 0 },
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
