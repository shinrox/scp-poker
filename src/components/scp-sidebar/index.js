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
      <div class="sidebar__header ${this.game.phase}">
        <div class="sidebar__round-score">
          <p class="sidebar__round-info">Round: ${this.game.round}</p>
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
      </div>

      <div class="sidebar__content ${this.game.phase}">
        <div class="sidebar__round-score">
          round score: ${this.player.score}&nbsp;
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
      </div>

      <div class="sidebar__footer ${this.game.phase} ">
        <div class="player-info__cash surface-elevated smart-surfaces-surface">
          $${this.player?.chips}
        </div>
        <div class="player-info">
          <div class="player-info__hands">
            <p>Hands</p>
            <span class="player-info__hands-value"
              >${this.game.maxHands - this.player.handsPlayed}</span
            >
          </div>
          <div class="player-info__discards">
            <p>Discards</p>
            <span class="player-info__discards-value"
              >${this.game.maxDiscards - this.player.discards}</span
            >
          </div>
        </div>
      </div>
    `;
  }
}

export default SCPSidebar;
