import { PDS } from 'pure-ds';
import { html } from 'lit';

import { sidebarStyles } from './styles.js';
import CoreConsumer from '../core-consumer/index.js';
import { consumerProperties } from '../core-consumer/properties.js';

export class CustomSidebar extends CoreConsumer {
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
      ['tokens', 'primitives', 'components'],
      [sidebarStyles],
    );
  }

  goBack() {
    window.history.pushState({}, '', '/');
    return this;
  }

  render() {
    return html`
      <div class="sidebar__header">
        <p class="score">Score</p>
        <span class="score__values"
          >${this.player?.score}/${this.game?.score}</span
        >
      </div>

      <div class="sidebar__content">
        <p>Content</p>
      </div>

      <div class="sidebar__footer">
        <div class="sidebar__footer-actions">
          <button class="btn-primary" type="button">Info</button>
          <button class="btn-outline" type="button" @click=${this.goBack}>
            Sair
          </button>
        </div>
        <div class="player-info">
          <div class="player-info__cash">$${this.player?.chips}</div>
          <div class="player-info__hands">
            <p>Hands</p>
            <span class="player-info__hands-value"
              >${this.player?.handsPlayed}/${this.game?.maxHands}</span
            >
          </div>
          <div class="player-info__discards">
            <p>Discards</p>
            <span class="player-info__discards-value"
              >${this.player?.discards}/${this.game?.maxDiscards}</span
            >
          </div>
        </div>
      </div>
    `;
  }
}

export default CustomSidebar;
