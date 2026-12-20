import { AnimateController } from '@lit-labs/motion';

/**
 * animations.js — Card-level animation controller for scp-card.
 *
 * The scoring chip tooltip (`.scp-card__info`) was previously revealed via a
 * CSS `transition` on `:host([scoring])`.  That works fine for the reveal, but
 * gave no way to know when the reveal finished so the parent component could
 * sequence the next phase.
 *
 * This module exports:
 *   - `CardAnimateController` — an AnimateController bound to an scp-card host
 *     that fires an optional `onScoringRevealComplete` callback when done.
 *   - `scoringRevealOptions` — animate() options for the chip info element.
 *   - `idleCardOptions` — no-op options so FLIP tracking stays live.
 */

// Duration must match the CSS transition on .scp-card__info so the JS timing
// and CSS transitions stay in sync.
const SCORING_REVEAL_DURATION = 300;
const SCORING_REVEAL_STAGGER = 300; // per-card stagger matches old CSS

/**
 * Wraps AnimateController for a single scp-card host.
 * Fires `onScoringRevealComplete` when all registered animate() directives
 * on this card finish.
 */
export class CardAnimateController extends AnimateController {
  constructor(host, { onScoringRevealComplete, disabled = false } = {}) {
    super(host, {
      defaultOptions: {},
      onComplete: () => {
        onScoringRevealComplete?.();
      },
      disabled,
    });
  }

  setDisabled(value) {
    this.disabled = value;
  }
}

/**
 * animate() options for the scoring chip info overlay.
 * Fades the `.scp-card__info` element in using a FLIP-compatible entrance.
 *
 * @param {number} index - card position in the scoring sequence (for stagger)
 * @param {CardAnimateController} controller
 */
export function scoringRevealOptions(index, controller) {
  return {
    controller,
    in: [
      { opacity: 0, transform: 'translateY(6px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ],
    skipInitial: true,
    keyframeOptions: {
      duration: SCORING_REVEAL_DURATION,
      delay: SCORING_REVEAL_STAGGER * index,
      easing: 'ease-out',
      fill: 'both',
    },
    // Only re-run when the `scoring` attribute actually changes to true
    guard: () => controller._host?.scoring === true,
  };
}

/**
 * No-op options — keeps FLIP position tracking active without running any
 * animation.  Use on elements that are not animating this cycle.
 *
 * @param {CardAnimateController} controller
 */
export function idleCardOptions(controller) {
  return {
    controller,
    keyframeOptions: { duration: 0 },
    skipInitial: true,
  };
}
