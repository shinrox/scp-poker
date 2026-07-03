import { PDS } from '@pure-ds/core';
import { html } from 'lit';

import { sidebarStyles } from './styles.js';
import CoreConsumer from '../core-consumer/index.js';
import { consumerProperties } from '../core-consumer/properties.js';

export class SCPSidebar extends CoreConsumer {
  static properties = {
    ...consumerProperties,
  };

  constructor() {
    super();
    this.adoptAllConsumers();
  }

  async connectedCallback() {
    super.connectedCallback();

    await PDS.adoptLayers(
      this.shadowRoot,
      ['tokens', 'primitives', 'components', 'utilities'],
      [sidebarStyles],
    );
  }

  disconnectedCallback() {
    super.disconnectedCallback();
  }

  /**
   * Dispatches commitphase to advance from SCORING.
   *
   * Previously this was wired directly to @animationend on the score counter,
   * which meant the phase machine would stall if the animation never fired
   * (CSS disabled, reduced-motion, slow paint, hidden element).
   *
   * Now called from updated() with a reliable fallback timer, and respects
   * ui.animationsEnabled — when animations are off the commit fires immediately.
   */
  commitScoring() {
    this.dispatchEvent(
      new CustomEvent('commitphase', {
        bubbles: true,
        composed: true,
        detail: {
          phase: this.game.phase,
          action: 'commit',
        },
      }),
    );
  }

  updated(changedProps) {
    super.updated(changedProps);

    // Only act when the game phase has just become 'scoring'
    if (!changedProps.has('game')) return;

    const prev = changedProps.get('game');
    const isNowScoring = this.game?.phase === 'scoring';
    const wasAlreadyScoring = prev?.phase === 'scoring';

    if (!isNowScoring || wasAlreadyScoring) return;

    if (!this.ui?.animationsEnabled) {
      // Animations disabled — commit synchronously
      this.commitScoring();
      return;
    }

    // Animations enabled — commit when the score counter animation ends,
    // with a 1 s fallback so a missed animationend never stalls the game.
    const scoreEl = this.renderRoot?.querySelector('.player__score');

    if (!scoreEl) {
      this.commitScoring();
      return;
    }

    let committed = false;

    const commit = () => {
      if (committed) return;
      committed = true;
      this.commitScoring();
    };

    scoreEl.addEventListener('animationend', commit, { once: true });
    // Fallback: if animation never fires (e.g. prefers-reduced-motion, element hidden)
    setTimeout(commit, 1000);
  }

  render() {
    return html`
      <div class="sidebar__round-info">
        <h4>ROUND ${this.game.round}</h4>
        <span>score at least</span>
        <span class="sidebar__round-score-value">
          <pds-icon
            sprite="/public/icons/scp-icons.svg"
            icon="poker-chip-fill"
          ></pds-icon>
          <span>${this.game.score}</span>
        </span>
      </div>

      <div class="sidebar__round-score card border-gradient shadow-md">
        <h4
          class="player__score"
          title="Current score"
        >
          score
          <pds-icon
            class="sidebar__round-score-icon"
            sprite="/public/icons/scp-icons.svg"
            icon="poker-chip-fill"
          ></pds-icon>
          <scp-counter value=${this.player.score}></scp-counter>
        </h4>

        <p class="game-table__hand-name">
          ${this.table.handPayout?.name}&nbsp;
        </p>

        <div
          class="sidebar__hand-score"
          title="Current hand chips and multipliers"
        >
          <span
            class="badge pad-lg badge-info badge-lg hand__chips hand__score"
            title="Current hand chips"
          >
            ${this.table.handPayout?.score}
          </span>
          <pds-icon
            sprite="/public/icons/scp-icons.svg"
            icon="x"
            size="sm"
          ></pds-icon>
          <span
            class="badge pad-lg badge-danger badge-lg hand__mult hand__score"
            title="Current hand multiplier"
          >
            ${this.table.handPayout?.multiplier}
          </span>
        </div>
      </div>

      <div class="sidebar__player-info">
        <div class="sidebar__player-status">
          <div class="sidebar__player-hands" title="Hands left">
            <pds-icon
              sprite="/public/icons/scp-icons.svg"
              icon="hand"
            ></pds-icon>
            <span class="sidebar__player-hands-value"
              >${this.game.maxHands - this.player.handsPlayed}</span
            >
          </div>
          <div class="sidebar__player-discards" title="Discards left">
            <pds-icon
              class="icon-danger"
              icon="trash-simple"
              sprite="/public/icons/scp-icons.svg"
            ></pds-icon>
            <span class="sidebar__player-discards-value"
              >${this.game.maxDiscards - this.player.discards}</span
            >
          </div>
        </div>

        <div class="sidebar__player-cash surface-elevated">
          <pds-icon
            sprite="/public/icons/scp-icons.svg"
            icon="coins"
            size="sm"
          ></pds-icon>
          <p>${this.player?.chips}</p>
        </div>
      </div>
    `;
  }
}

export default SCPSidebar;
