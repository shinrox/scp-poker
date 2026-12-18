import { GamePhase, HandRanking } from './state/index.js';
import { ICONS_SPRITE } from './utils/paths.js';

/**
 * ScoringEngine — pure functions for all scoring calculations.
 * Nothing here mutates state; every function takes data in and returns a result.
 * The store applies the returned deltas.
 */

// ---------------------------------------------------------------------------
// pokersolver `values` structure (sparse array, null slots between groups)
// ---------------------------------------------------------------------------
//
// Standard game (≤5 cards):
//   High Card   values = [["Ks"],null,["Jh"],null,null,["8c"],...]
//   One Pair    values = [["Ks"],...,["2h","2d"],null]
//   Straight    values = [["6s"],["5h"],["4c"],["3d"],["2h"],null]
//   Flush       values = [["Kh"],null,["Jh"],...,["2h"],null]
//   Full House  values = [["8h","8s"],null,...,["2h","2d","2c"],null]
//   Four of a Kind  values = [["Ks"],...,["2h","2d","2c","2s"],null]
//
// Pai Gow game (6–7 cards) — values contains ALL 7 cards including kickers:
//   Three Pair  values = [["Kh"],null,null,null,null,["8h","8d"],null,null,["5s","5c"],null,null,["2h","2d"],null]
//   Straight 7  values = [["Ah"],["Kd"],null×6,["6s"],["5h"],["4c"],["3d"],["2h"],null]
//               → Wheel straight: A+2+3+4+5 score, K and 6 are kickers
//   Flush 7     values = all 7 singletons → best 5 by rank score
//
// KEY RULE: For straight-based hands we find the first run of 5 consecutive
// non-null positions in the raw sparse array (not in the dense filtered list).
// This correctly handles the Wheel (A plays low) and kicker exclusion.

/**
 * Returns non-null groups from pokersolver's sparse values array.
 * @param {Array} values
 * @returns {Array[]}
 */
function denseGroups(values) {
  return (values || []).filter(g => g !== null && g !== undefined);
}

/**
 * Finds the 5-card straight run inside pokersolver's sparse values array.
 * The 5 consecutive straight cards always occupy 5 consecutive non-null
 * positions. Kicker cards are separated by null gaps.
 *
 * Handles the Wheel (A-2-3-4-5) where the Ace appears at index 0 but is
 * played low: the run of 5 is found at the low end of the array.
 *
 * @param {Array} values - raw sparse pokersolver values array
 * @returns {Array[]} array of 5 singleton groups forming the straight
 */
function findStraightRun(values) {
  const len = (values || []).length;
  let run = [];

  for (let i = 0; i < len; i += 1) {
    const g = values[i];
    if (g !== null && g !== undefined && g.length === 1) {
      run.push(g);
      if (run.length === 5) return run;
    } else if (run.length > 0 && run.length < 5) {
      // A gap before completing the run — reset and keep looking
      run = [];
    }
  }

  // Fallback: return first 5 singletons (valid straight should never reach here)
  return denseGroups(values).filter(g => g.length === 1).slice(0, 5);
}

/**
 * Builds a Set of "suit+value" keys from pokersolver card objects
 * for fast membership testing.
 */
function cardKeySet(solverCards) {
  const set = new Set();
  (solverCards || []).forEach(c => set.add(`${c.suit}${c.value}`));
  return set;
}

// ---------------------------------------------------------------------------
// Scoring card selectors
// ---------------------------------------------------------------------------
//
// Each selector receives { groups, values } and returns an array of groups
// (arrays of pokersolver card objects). The result is flattened into the
// scoring card set.
//
//   groups  — dense (null-stripped) array of card groups from values
//   values  — raw sparse pokersolver values array (needed for straight runs)
//
// Scoring rules:
//   HIGH_CARD             → only the highest card
//   ONE_PAIR              → the two paired cards; kickers do not score
//   TWO_PAIR              → both pairs; kicker does not score
//   THREE_OF_A_KIND       → the three matching cards; kickers do not score
//   STRAIGHT              → the 5 consecutive cards (run detection); kickers excluded
//   FLUSH                 → the 5 highest same-suit cards; kickers excluded
//   FULL_HOUSE            → all 5 (trips + pair)
//   FOUR_OF_A_KIND        → only the four matching cards; kicker excluded
//   STRAIGHT_FLUSH        → the 5 consecutive same-suit cards
//   ROYAL_FLUSH           → A-K-Q-J-T same suit
//   THREE_PAIR            → all three pairs (6 cards); lone kicker excluded
//   THREE_OF_KIND_TWO_PAIR → trips + both pairs; lone kicker excluded
//   TWO_THREE_OF_A_KIND   → both trips (6 cards); lone kicker excluded
//   FOUR_OF_A_KIND_PAIR   → quads + pair (6 cards); lone kicker excluded

const SCORING_CARD_SELECTORS = {
  [HandRanking.HIGH_CARD]: ({ groups }) =>
    [groups[0]],

  [HandRanking.ONE_PAIR]: ({ groups }) =>
    groups.filter(g => g.length === 2),

  [HandRanking.TWO_PAIR]: ({ groups }) =>
    groups.filter(g => g.length === 2).slice(0, 2),

  [HandRanking.THREE_OF_A_KIND]: ({ groups }) =>
    groups.filter(g => g.length === 3),

  [HandRanking.STRAIGHT]: ({ values }) =>
    findStraightRun(values),

  [HandRanking.FLUSH]: ({ groups }) =>
    groups.filter(g => g.length === 1).slice(0, 5),

  [HandRanking.FULL_HOUSE]: ({ groups }) =>
    groups.filter(g => g.length >= 2),

  [HandRanking.FOUR_OF_A_KIND]: ({ groups }) =>
    groups.filter(g => g.length === 4),

  [HandRanking.STRAIGHT_FLUSH]: ({ values }) =>
    findStraightRun(values),

  [HandRanking.ROYAL_FLUSH]: ({ values }) =>
    findStraightRun(values),

  // Pai Gow extended hands
  [HandRanking.THREE_PAIR]: ({ groups }) =>
    groups.filter(g => g.length === 2).slice(0, 3),

  [HandRanking.THREE_OF_A_KIND_TWO_PAIR]: ({ groups }) =>
    groups.filter(g => g.length >= 2),

  [HandRanking.TWO_THREE_OF_A_KIND]: ({ groups }) =>
    groups.filter(g => g.length === 3),

  [HandRanking.FOUR_OF_A_KIND_PAIR]: ({ groups }) =>
    groups.filter(g => g.length >= 2),
};

/**
 * Marks which cards in the hand are "scoring" for the evaluated hand rank.
 *
 * @param {object[]} hand - full hand array from croupier
 * @param {{ rank: number, values: Array }} evaluated - from Croupier.evaluateHand()
 * @returns {object[]} new hand array with `scoring` boolean set on each card
 */
export function resolveScoringCards(hand, evaluated) {
  const { rank, values } = evaluated;
  const selector = SCORING_CARD_SELECTORS[rank];

  if (!selector) {
    return hand.map(card => ({ ...card, scoring: false }));
  }

  const groups = denseGroups(values);
  const scoringGroups = selector({ groups, values }).flat();
  const scoringKeySet = cardKeySet(scoringGroups);

  return hand.map(card => ({
    ...card,
    // Our card: { label, suit }  ↔  pokersolver card: { value, suit }
    scoring: card.selected && scoringKeySet.has(`${card.suit}${card.label}`),
  }));
}

/**
 * Computes the raw chip contribution from the scoring cards in the hand.
 * @param {object[]} hand - hand with `scoring` flags set
 * @returns {number}
 */
export function computeHandChips(hand) {
  return hand
    .filter(card => card.scoring)
    .reduce((acc, card) => acc + card.chips, 0);
}

/**
 * Computes the final payout for a played hand.
 * @param {number} handChips
 * @param {{ score: number, multiplier: number }} handPayout
 * @returns {number}
 */
export function computePayout(handChips, handPayout) {
  const { score, multiplier } = handPayout;
  return (handChips + score) * multiplier;
}

/**
 * Builds the round-end score breakdown (base reward, hands-left bonus,
 * no-discard bonus).
 * @param {{ score: number, chips: number, maxHands: number }} game
 * @param {{ handsPlayed: number, discards: number }} player
 * @returns {{ roundScores: object[], totalPayout: number }}
 */
export function buildRoundScores(game, player) {
  if (game.phase === GamePhase.GAME_OVER) {
    return { roundScores: [], totalPayout: 0 };
  }

  const handsLeft = Math.max(0, game.maxHands - player.handsPlayed);
  const noDiscardUsed = !player.discards;

  const roundScores = [
    {
      label: `
        <div class="score__round">
          <span>score at least</span>
          <b><scp-icon sprite="${ICONS_SPRITE}" icon="poker-chip-fill"></scp-icon>
          ${game.score}</b>
        </div>
      `,
      chips: game.chips,
    },
    {
      label: `<b>${handsLeft}</b> hands left [$1 per hand]`,
      chips: handsLeft,
    },
  ];

  if (noDiscardUsed) {
    roundScores.push({ label: `<p>no discard used</p>`, chips: 2 });
  }

  const totalPayout = roundScores.reduce((acc, s) => acc + s.chips, 0);
  return { roundScores, totalPayout };
}

/**
 * Returns clean per-round reset deltas.
 * @returns {{ playerReset: object, tableReset: object, gameReset: object }}
 */
export function buildRoundReset() {
  return {
    playerReset: { handsPlayed: 0, score: 0, discards: 0 },
    tableReset:  { hand: [] },
    gameReset:   { totalPayout: 0 },
  };
}
