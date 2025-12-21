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
        <h4>Round: ${this.game.round}</h4>
        <spam>score at least</spam>
        <span class="sidebar__round-score-value">
          <pds-icon
            sprite="/src/icons/scp-icons.svg"
            icon="poker-chip"
            width="25px"
            height="25px"
          ></pds-icon>
          <span>${this.game.score}</span>
        </span>
      </div>

      <div class="sidebar__round-score ${this.game.phase} border-gradient-soft">
        <h4>round score: ${this.player.score}&nbsp;</h4>
        <div class="sidebar__hand-score">
          <span class="badge pad-lg badge-info badge-lg">
            ${this.table.handPayout?.score}
          </span>
          <pds-icon icon="x"></pds-icon>
          <span class="badge pad-lg badge-danger badge-lg">
            ${this.table.handPayout?.multiplier}
          </span>
        </div>
      </div>

      <div class="sidebar__player-info ${this.game.phase} ">
        <div class="sidebar__player-status">
          <div class="sidebar__player-hands">
            <h5>Hands</h5>
            <span class="sidebar__player-hands-value"
              >${this.game.maxHands - this.player.handsPlayed}</span
            >
          </div>
          <div class="sidebar__player-discards">
            <h5>Discards</h5>
            <span class="sidebar__player-discards-value"
              >${this.game.maxDiscards - this.player.discards}</span
            >
          </div>
        </div>

        <p class="sidebar__player-cash surface-elevated">
          <pds-icon
            sprite="/src/icons/scp-icons.svg"
            icon="currency-dollar"
            size="sm"
          ></pds-icon>
          ${this.player?.chips}
        </p>
      </div>
    `;
  }
}

export default SCPSidebar;
