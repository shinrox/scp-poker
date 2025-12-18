import { PDS } from '@pure-ds/core';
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
      ['tokens', 'primitives', 'components', 'utilities'],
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

  showInfo(ev) {
    ev.preventDefault();
    ev.stopPropagation();
    console.log('show info');
    this.dispatchEvent(
      new CustomEvent('showmodal', {
        bubbles: true,
        composed: true,
        detail: {
          modal: 'help',
          tab: 'info',
        },
      }),
    );
    return this;
  }

  onKeyUp(ev) {
    const fn = this._shortcuts[ev.key];

    if (fn) {
      fn.call(this, ev);
      ev.stopPropagation();
      ev.preventDefault();
    }
  }

  render() {
    return html`
      <div class="sidebar__header">
        <nav data-dropdown="" class="align-left">
          <button class="btn-outline icon-only btn-sm">
            <pds-icon icon="list" size="sm"></pds-icon>
          </button>
          <menu>
            <li>
              <a href="#" @click=${this.showInfo}>
                <pds-icon icon="info" size="sm"> </pds-icon> Info (I)
              </a>
            </li>
            <li>
              <a href="/">
                <pds-icon icon="x-circle" size="sm"> </pds-icon> Quit (Q)
              </a>
            </li>
          </menu>
        </nav>
        <div class="sidebar__score">
          <p class="score">Score</p>
          <span class="score__values">
            ${this.player?.score}/${this.game?.score}
          </span>
        </div>
      </div>

      <div class="sidebar__content">
        <p>ROUND: ${this.game?.round}</p>

        <div class="sidebar__hand-score">
          <span class="badge pad-lg badge-info badge-lg">
            ${this.table.handPayout?.score}
          </span>
          <pds-icon icon="x"></pds-icon>
          <span class="badge pad-lg badge-danger badge-lg">
            ${this.table.handPayout?.multiplier}
          </span>
        </div>

        <div>${this.table.handPayout?.name}&nbsp;</div>
      </div>

      <div class="sidebar__footer">
        <div class="player-info">
          <div class="player-info__cash">$${this.player?.chips}</div>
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
