import { PDS } from 'pure-ds';
import { html } from 'lit';

import { sidebarStyles } from './styles.js';
import CoreConsumer from '../core-consumer/index.js';
import { consumerProperties } from '../core-consumer/properties.js';

export class SCPSidebar extends CoreConsumer {
  static properties = {
    ...consumerProperties,
  };

  _shortcuts = {};

  constructor() {
    super();

    this._shortcuts = {
      i: this.showInfo,
      q: this.goBack,
    };

    this.adoptAllConsumers();
  }

  async connectedCallback() {
    super.connectedCallback();

    await PDS.adoptLayers(
      this.shadowRoot,
      ['tokens', 'primitives', 'components'],
      [sidebarStyles],
    );

    this.onKeyUp = this.onKeyUp.bind(this);
    document.addEventListener('keyup', this.onKeyUp);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener('keyup', this.onKeyUp);
  }

  goBack() {
    window.history.pushState({}, '', '/');
    return this;
  }

  showInfo() {
    console.log('show info');
    return this;
  }

  onKeyUp(e) {
    console.log(e.key);
    const fn = this._shortcuts[e.key];

    if (fn) {
      fn.call(this);
      e.stopPropagation();
    }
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
        <p>ROUND: ${this.game?.round}</p>
      </div>

      <div class="sidebar__footer">
        <div class="sidebar__footer-actions">
          <button class="btn-primary btn-sm" type="button" title="Game info">
            Info (I)
          </button>
          <button
            class="btn-outline btn-sm"
            type="button"
            title="Quit"
            @click=${this.goBack}
          >
            Sair (Q)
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

export default SCPSidebar;
