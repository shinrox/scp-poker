export const HandRanking = {
  // Standard 5-card hands (available with maxPlayingHand = 5)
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

  // Extended Pai Gow hands (unlocked when maxPlayingHand >= 6 or 7)
  // These map directly to pokersolver's paigowpokerfull ranks (rank - 1 offset)
  THREE_PAIR: 10,              // Three pairs in 6+ cards  (solver rank 4)
  THREE_OF_A_KIND_TWO_PAIR: 11,// Trips + two pair (solver rank 7)
  TWO_THREE_OF_A_KIND: 12,     // Two separate trips      (solver rank 8)
  FOUR_OF_A_KIND_PAIR: 13,     // Four of a kind + pair+  (solver rank 13)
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

  THREE_PAIR: 'Three Pair',
  THREE_OF_A_KIND_TWO_PAIR: 'Three of a Kind with Two Pair',
  TWO_THREE_OF_A_KIND: 'Two Three of a Kind',
  FOUR_OF_A_KIND_PAIR: 'Four of a Kind + Pair',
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

/**
 * Explicit phase transition table.
 * Maps each phase to the set of phases it is allowed to transition into.
 * Use canTransition() to validate before changing game.phase.
 */
export const PhaseTransitions = {
  [GamePhase.INITIAL]: new Set([GamePhase.DEALING]),
  [GamePhase.DEALING]: new Set([GamePhase.HOLDING]),
  [GamePhase.HOLDING]: new Set([
    GamePhase.PLAYING,
    GamePhase.DISCARDING,
    // re-evaluating after a card toggle stays in HOLDING
    GamePhase.HOLDING,
  ]),
  [GamePhase.DISCARDING]: new Set([GamePhase.DEALING]),
  [GamePhase.PLAYING]: new Set([GamePhase.EVALUATING]),
  [GamePhase.EVALUATING]: new Set([GamePhase.JOKING, GamePhase.SCORING]),
  [GamePhase.JOKING]: new Set([GamePhase.SCORING]),
  [GamePhase.SCORING]: new Set([
    GamePhase.DISCARDING,
    GamePhase.SHOPPING,
    GamePhase.GAME_OVER,
  ]),
  [GamePhase.SHOPPING]: new Set([GamePhase.DEALING]),
  [GamePhase.GAME_OVER]: new Set([GamePhase.INITIAL]),
};

/**
 * Returns true if transitioning from `from` to `to` is a declared valid move.
 *
 * @param {string} from - current GamePhase value
 * @param {string} to   - target GamePhase value
 * @returns {boolean}
 */
export function canTransition(from, to) {
  const allowed = PhaseTransitions[from];
  return allowed ? allowed.has(to) : false;
}

export const getGameState = () => ({
  phase: GamePhase.INITIAL,
  round: 0,
  chips: 0,
  lastAction: null,
  lastPayout: 0,
  gameHistory: [],
  maxHandSize: 7,
  maxHands: 3,
  maxPlayingHand: 5,
  maxDiscards: 3,
  roundScores: [],
  jokers: [],
  vouchers: [],
  maxShopJokers: 2,
  maxShopVouchers: 1,
  shopLvl: 0,
  maxPlayerJokers: 5,
  score: 0,
});

export const getPlayerState = () => ({
  id: 'player_1',
  name: 'Player',
  chips: 3,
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
  moneySpent: 0,
  itemsBought: 0,
  playedCount: 0,
  discardsCount: 0,
});

export const getTableState = () => ({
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
});

export const getCroupierState = () => ({
  id: 'croupier_1',
  name: 'Croupier',
  deck: [],
  isDealing: false,
  dealSpeed: 'normal',
  shuffleCount: 0,
  graveyard: [],
  deckSize: 52,
});

export const getScoreState = () => ({
  totalWins: 0,
  totalLosses: 0,
  highestWin: 0,
  currentStreak: 0,
  bestStreak: 0,
});

export const getUIState = () => ({
  theme: 'system',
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
  locale: 'en',
});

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

  // -------------------------------------------------------------------------
  // Pai Gow extended hands — available when maxPlayingHand >= 6 or 7
  // -------------------------------------------------------------------------

  [HandRanking.THREE_PAIR]: {
    name: HandRankingNames.THREE_PAIR,
    score: 55,
    multiplier: 3,
    timesPlayed: 0,
    upgrade: [20, 2],
    description: 'Three pairs in one hand. Requires 6+ cards played.',
    lvl: 1,
  },
  [HandRanking.THREE_OF_A_KIND_TWO_PAIR]: {
    name: HandRankingNames.THREE_OF_A_KIND_TWO_PAIR,
    score: 90,
    multiplier: 5,
    timesPlayed: 0,
    upgrade: [30, 3],
    description: 'Three of a kind plus two pair. Requires 7 cards played.',
    lvl: 1,
  },
  [HandRanking.TWO_THREE_OF_A_KIND]: {
    name: HandRankingNames.TWO_THREE_OF_A_KIND,
    score: 120,
    multiplier: 6,
    timesPlayed: 0,
    upgrade: [35, 4],
    description: 'Two separate three of a kinds. Requires 6+ cards played.',
    lvl: 1,
  },
  [HandRanking.FOUR_OF_A_KIND_PAIR]: {
    name: HandRankingNames.FOUR_OF_A_KIND_PAIR,
    score: 160,
    multiplier: 10,
    timesPlayed: 0,
    upgrade: [40, 5],
    description: 'Four of a kind with a pair or better. Requires 6+ cards played.',
    lvl: 1,
  },
});
