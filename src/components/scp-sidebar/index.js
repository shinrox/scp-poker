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

  render() {
    return html`
      <div class="sidebar__round-info ${this.game.phase}">
        <h4>ROUND ${this.game.round}</h4>
        <spam>score at least</spam>
        <span class="sidebar__round-score-value">
          <pds-icon
            sprite="/src/icons/scp-icons.svg"
            icon="poker-chip"
          ></pds-icon>
          <span>${this.game.score}</span>
        </span>
      </div>

      <div
        class="sidebar__round-score ${this.game
          .phase} card border-gradient-soft shadow-md"
      >
        <h4 title="Current score">
          score
          <pds-icon
            sprite="/src/icons/scp-icons.svg"
            icon="poker-chip"
          ></pds-icon>
          ${this.player.score}
        </h4>

        <p class="game-table__hand-name">
          ${this.table.handPayout?.name}&nbsp;
        </p>

        <div
          class="sidebar__hand-score"
          title="Current hand chips and multipliers"
        >
          <span
            class="badge pad-lg badge-info badge-lg"
            title="Current hand chips"
          >
            ${this.table.handPayout?.score}
          </span>
          <pds-icon icon="x"></pds-icon>
          <span
            class="badge pad-lg badge-danger badge-lg"
            title="Current hand multiplier"
          >
            ${this.table.handPayout?.multiplier}
          </span>
        </div>
      </div>

      <div class="sidebar__player-info ${this.game.phase} ">
        <div class="sidebar__player-status">
          <div class="sidebar__player-hands" title="Hands left">
            <pds-icon
              icon="hand"
              size="lg"
              sprite="/src/icons/scp-icons.svg"
            ></pds-icon>
            <span class="sidebar__player-hands-value"
              >${this.game.maxHands - this.player.handsPlayed}</span
            >
          </div>
          <div class="sidebar__player-discards" title="Discards left">
            <pds-icon
              size="lg"
              class="icon-danger"
              icon="trash-simple"
              sprite="/src/icons/scp-icons.svg"
            ></pds-icon>
            <span class="sidebar__player-discards-value"
              >${this.game.maxDiscards - this.player.discards}</span
            >
          </div>
        </div>

        <p class="sidebar__player-cash surface-elevated">
          <pds-icon
            sprite="/src/icons/scp-icons.svg"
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
