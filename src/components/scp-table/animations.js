import gsap from 'gsap';

/**
 * animations.js — All GSAP animations for scp-table.
 *
 * Every phase function returns a Promise that resolves when all tweens finish.
 * The component awaits the promise then calls commitPhase() — no animationend
 * listeners, no fallback timers, no @lit-labs/motion dependency.
 *
 * Phase overview:
 *   dealing    — cards fly in from the right (deck position)
 *   discarding — selected cards fly out to the right, reversed stagger
 *   playing    — selected cards fly up toward the joker row
 *   evaluating — scoring cards lift 30px from their played position
 *   joking     — scoring jokers wobble one after the other
 */

// ---------------------------------------------------------------------------
// Timing (seconds)
// ---------------------------------------------------------------------------

const DEAL_DURATION     = 0.5;
const DEAL_STAGGER      = 0.1;
const DISCARD_DURATION  = 0.5;
const DISCARD_STAGGER   = 0.08;
const PLAY_DURATION     = 0.5;
const PLAY_STAGGER      = 0.25;
const EVAL_DURATION     = 0.6;   // up only, no yoyo
const EVAL_STAGGER      = 0.3;
const JOKER_DURATION    = 1.0;   // per joker, sequential

// ---------------------------------------------------------------------------
// Deal — cards enter from the right (off-screen deck position)
// ---------------------------------------------------------------------------

/**
 * @param {Element[]} cardElements - elements with `.scp-card--dealing` class
 * @param {boolean}   enabled
 * @returns {Promise<void>}
 */
export function animateDeal(cardElements, enabled) {
  if (cardElements.length === 0) return Promise.resolve();

  if (!enabled) {
    // Skip animation — snap to final position immediately
    gsap.set(cardElements, { clearProps: 'all' });
    return Promise.resolve();
  }

  // Set initial off-screen state before animating
  gsap.set(cardElements, { x: '50vw', rotation: -80, opacity: 0 });

  return new Promise(resolve => {
    const tl = gsap.timeline({ onComplete: resolve });

    cardElements.forEach((el, idx) => {
      tl.to(
        el,
        {
          x: 0,
          rotation: 0,
          opacity: 1,
          duration: DEAL_DURATION,
          ease: 'power2.out',
          onComplete() {
            gsap.set(el, { clearProps: 'all' });
          },
        },
        idx * DEAL_STAGGER,
      );
    });
  });
}

// ---------------------------------------------------------------------------
// Discard — selected cards fly out to the right, last-selected flies first
// ---------------------------------------------------------------------------

/**
 * @param {Element[]} cardElements - selected cards in REVERSED order
 * @param {boolean}   enabled
 * @returns {Promise<void>}
 */
export function animateDiscard(cardElements, enabled) {
  if (cardElements.length === 0) return Promise.resolve();

  if (!enabled) return Promise.resolve();

  return new Promise(resolve => {
    const tl = gsap.timeline({ onComplete: resolve });

    cardElements.forEach((el, idx) => {
      tl.to(
        el,
        {
          x: '100vw',
          rotation: -80,
          opacity: 0,
          duration: DISCARD_DURATION,
          ease: 'power2.in',
        },
        idx * DISCARD_STAGGER,
      );
    });
  });
}

// ---------------------------------------------------------------------------
// Play — selected cards fly toward the centre of the joker row
// ---------------------------------------------------------------------------

/**
 * @param {Element[]} cardElements
 * @param {{ [id: string]: { moveX: number, moveY: number } }} layout
 * @param {boolean}   enabled
 * @returns {Promise<void>}
 */
export function animatePlay(cardElements, layout, enabled) {
  if (cardElements.length === 0) return Promise.resolve();

  if (!enabled) {
    cardElements.forEach(el => el.classList.add('played'));
    return Promise.resolve();
  }

  return new Promise(resolve => {
    const tl = gsap.timeline({ onComplete: resolve });

    cardElements.forEach((el, idx) => {
      const id = el.getAttribute('id');
      const { moveX = 0, moveY = 0 } = layout?.[id] || {};

      tl.to(
        el,
        {
          x: moveX,
          y: moveY,
          duration: PLAY_DURATION,
          ease: 'power2.inOut',
          onComplete() {
            el.classList.add('played');
          },
        },
        idx * PLAY_STAGGER,
      );
    });
  });
}

// ---------------------------------------------------------------------------
// Evaluate — scoring cards lift upward from their played position
// ---------------------------------------------------------------------------

/**
 * Cards stay at the elevated position after this animation so discard can
 * start from there. Call clearGsapStyles() on the next deal to reset.
 *
 * @param {Element[]} cardElements - scoring cards
 * @param {boolean}   enabled
 * @returns {Promise<void>}
 */
export function animateEvaluate(cardElements, enabled) {
  if (cardElements.length === 0) return Promise.resolve();

  if (!enabled) return Promise.resolve();

  return new Promise(resolve => {
    const tl = gsap.timeline({ onComplete: resolve });

    cardElements.forEach((el, idx) => {
      const currentY = gsap.getProperty(el, 'y') || 0;

      tl.to(
        el,
        {
          y: currentY - 30,
          duration: EVAL_DURATION,
          ease: 'power2.out',
        },
        idx * EVAL_STAGGER,
      );
    });
  });
}

// ---------------------------------------------------------------------------
// Jokers — scoring jokers wobble one after the other
// ---------------------------------------------------------------------------

/**
 * @param {Element[]} jokerElements - scoring joker .joker__item elements
 * @param {boolean}   enabled
 * @returns {Promise<void>}
 */
export function animateJokers(jokerElements, enabled) {
  if (jokerElements.length === 0) return Promise.resolve();

  if (!enabled) return Promise.resolve();

  return new Promise(resolve => {
    const tl = gsap.timeline({ onComplete: resolve });

    jokerElements.forEach((el, idx) => {
      tl.to(
        el,
        {
          keyframes: [
            { rotation: 0,  duration: 0 },
            { rotation: 2,  duration: JOKER_DURATION * 0.25 },
            { rotation: -2, duration: JOKER_DURATION * 0.25 },
            { rotation: 2,  duration: JOKER_DURATION * 0.25 },
            { rotation: 0,  duration: JOKER_DURATION * 0.25 },
          ],
          ease: 'none',
          transformOrigin: 'center bottom',
        },
        idx * JOKER_DURATION, // sequential: each starts after the previous finishes
      );
    });
  });
}

// ---------------------------------------------------------------------------
// Utility
// ---------------------------------------------------------------------------

/**
 * Clear all GSAP inline styles from elements (call before dealing a new hand).
 * @param {Element[]} elements
 */
export function clearGsapStyles(elements) {
  if (elements.length) gsap.set(elements, { clearProps: 'all' });
}
