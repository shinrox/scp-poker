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

  render() {
    const extraScore = this.player.score / this.game.score;
    const onFireClass = extraScore > 1.5 ? 'on-fire' : '';

    return html`
      <div class="sidebar__round-info">
        <h4>ROUND ${this.game.round}</h4>
        <spam>score at least</spam>
        <span class="sidebar__round-score-value">
          <pds-icon
            sprite="/icons/scp-icons.svg"
            icon="poker-chip-fill"
          ></pds-icon>
          <span>${this.game.score}</span>
        </span>
      </div>

      <div
        class="sidebar__round-score card border-gradient-soft shadow-md ${onFireClass}"
      >
        <h4
          class="player__score"
          title="Current score"
          @animationend=${this.commitScoring}
        >
          score
          <pds-icon
            class="sidebar__round-score-icon"
            sprite="/icons/scp-icons.svg"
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
            <pds-icon
              class="info fire-icon"
              icon="animated-fire"
              sprite="/icons/scp-icons.svg"
              size="3em"
            ></pds-icon>
            ${this.table.handPayout?.score}
          </span>
          <pds-icon icon="x" size="sm"></pds-icon>
          <span
            class="badge pad-lg badge-danger badge-lg hand__mult hand__score"
            title="Current hand multiplier"
          >
            <pds-icon
              class="danger fire-icon"
              icon="animated-fire"
              size="3em"
              sprite="/icons/scp-icons.svg"
            ></pds-icon>
            ${this.table.handPayout?.multiplier}
          </span>
        </div>
      </div>

      <div class="sidebar__player-info">
        <div class="sidebar__player-status">
          <div class="sidebar__player-hands" title="Hands left">
            <pds-icon icon="hand" sprite="/icons/scp-icons.svg"></pds-icon>
            <span class="sidebar__player-hands-value"
              >${this.game.maxHands - this.player.handsPlayed}</span
            >
          </div>
          <div class="sidebar__player-discards" title="Discards left">
            <pds-icon
              class="icon-danger"
              icon="trash-simple"
              sprite="/icons/scp-icons.svg"
            ></pds-icon>
            <span class="sidebar__player-discards-value"
              >${this.game.maxDiscards - this.player.discards}</span
            >
          </div>
        </div>

        <p class="sidebar__player-cash surface-elevated">
          <pds-icon
            sprite="/icons/scp-icons.svg"
            icon="coins"
            size="sm"
          ></pds-icon>
          ${this.player?.chips}
        </p>
      </div>
    `;
  }
}

export default SCPSidebar;
