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
  JOKING: 'joking',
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
  maxDiscards: 4,
  roundScores: [],
  jokers: [],
  vouchers: [],
  maxShopJokers: 2,
  maxShopVouchers: 1,
  maxShopQuality: 0,
  maxPlayerJokers: 5,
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
  jokers: [],
  vouchers: [],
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
  currentMult: 0,
  currentChips: 0,
  jokerScores: [],
  handScore: 0,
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

export const getPayoutTable = () => ({
  [HandRanking.HIGH_CARD]: {
    name: HandRankingNames.HIGH_CARD,
    description: 'Nothing else matches. Highest card scores, and no others.',
    score: 5,
    multiplier: 1,
    timesPlayed: 0,
    upgrade: [10, 1],
    lvl: 1,
  },
  [HandRanking.ONE_PAIR]: {
    name: HandRankingNames.ONE_PAIR,
    score: 10,
    multiplier: 2,
    timesPlayed: 0,
    upgrade: [15, 1],
    description: 'Two cards of the same rank. (xx)',
    possibleMatches: [
      HandRanking.TWO_PAIR,
      HandRanking.THREE_OF_A_KIND,
      HandRanking.FULL_HOUSE,
      HandRanking.FOUR_OF_A_KIND,
    ],
    lvl: 1,
  },
  [HandRanking.TWO_PAIR]: {
    name: HandRankingNames.TWO_PAIR,
    score: 20,
    multiplier: 2,
    timesPlayed: 0,
    upgrade: [20, 1],
    description: 'Two pairs in one hand. (xxzz)',
    possibleMatches: [HandRanking.FULL_HOUSE, HandRanking.FOUR_OF_A_KIND],
    lvl: 1,
  },
  [HandRanking.THREE_OF_A_KIND]: {
    name: HandRankingNames.THREE_OF_A_KIND,
    score: 30,
    multiplier: 3,
    timesPlayed: 0,
    upgrade: [20, 2],
    description: 'Three cards of the same rank.',
    possibleMatches: [HandRanking.FULL_HOUSE, HandRanking.FOUR_OF_A_KIND],
    lvl: 1,
    code: 'SCP-173',
  },
  [HandRanking.STRAIGHT]: {
    name: HandRankingNames.STRAIGHT,
    score: 30,
    multiplier: 4,
    timesPlayed: 0,
    upgrade: [30, 3],
    description: 'Five cards in consecutive order.',
    possibleMatches: [HandRanking.STRAIGHT_FLUSH, HandRanking.ROYAL_FLUSH],
    lvl: 1,
  },
  [HandRanking.FLUSH]: {
    name: HandRankingNames.FLUSH,
    score: 35,
    multiplier: 4,
    timesPlayed: 0,
    upgrade: [15, 2],
    possibleMatches: [HandRanking.STRAIGHT_FLUSH, HandRanking.ROYAL_FLUSH],
    description: 'Five cards of the same suit.',
    lvl: 1,
  },
  [HandRanking.FULL_HOUSE]: {
    name: HandRankingNames.FULL_HOUSE,
    score: 40,
    multiplier: 4,
    timesPlayed: 0,
    upgrade: [25, 2],
    description: 'A three pair and a two pair combined. (xxxzz)',
    lvl: 1,
  },
  [HandRanking.FOUR_OF_A_KIND]: {
    name: HandRankingNames.FOUR_OF_A_KIND,
    score: 60,
    multiplier: 7,
    upgrade: [30, 3],
    description: 'Four cards of the same rank. (xxxx)',
    timesPlayed: 0,
    lvl: 1,
  },
  [HandRanking.STRAIGHT_FLUSH]: {
    name: HandRankingNames.STRAIGHT_FLUSH,
    score: 100,
    multiplier: 8,
    timesPlayed: 0,
    upgrade: [40, 4],
    description: 'Five cards in consecutive order of the same suit.',
    possibleMatches: [HandRanking.ROYAL_FLUSH],
    lvl: 1,
  },
  [HandRanking.ROYAL_FLUSH]: {
    name: HandRankingNames.ROYAL_FLUSH,
    score: 150,
    multiplier: 9,
    timesPlayed: 0,
    upgrade: [50, 5],
    description: 'Highest Five cards in consecutive order of the same suit.',
    lvl: 1,
  },
});
