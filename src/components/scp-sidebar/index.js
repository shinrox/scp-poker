import { PDS } from '@pure-ds/core';
import { html } from 'lit';
import { msg } from '@lit/localize';
import gsap from 'gsap';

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
        detail: { phase: this.game.phase, action: 'commit' },
      }),
    );
  }

  async updated(changedProps) {
    super.updated(changedProps);

    if (!changedProps.has('game')) return;

    const prev = changedProps.get('game');
    const isNowScoring = this.game?.phase === 'scoring';
    const wasAlreadyScoring = prev?.phase === 'scoring';

    if (!isNowScoring || wasAlreadyScoring) return;

    const scoreEl = this.renderRoot?.querySelector('.player__score');
    const enabled = this.ui?.animationsEnabled !== false;

    if (enabled && scoreEl) {
      await gsap.to(scoreEl, {
        scale: 1.1,
        duration: 0.4,
        delay: 0.3,
        ease: 'power2.out',
        yoyo: true,
        repeat: 1,
      });
    }

    this.commitScoring();
  }

  render() {
    return html`
      <div class="sidebar__round-info">
        <h4>${msg('ROUND')} ${this.game.round}</h4>
        <span>${msg('score at least')}</span>
        <span class="sidebar__round-score-value">
          <scp-icon
            sprite="${import.meta.env.BASE_URL}icons/scp-icons.svg"
            icon="poker-chip-fill"
            size="1.2em"
          ></scp-icon>
          <span>${this.game.score}</span>
        </span>
      </div>

      <div class="sidebar__round-score card border-gradient shadow-md">
        <h4
          class="player__score"
          title=${msg('Current score')}
        >
          ${msg('score')}
          <scp-icon
            class="sidebar__round-score-icon"
            sprite="${import.meta.env.BASE_URL}icons/scp-icons.svg"
            icon="poker-chip-fill"
            size="1em"
          ></scp-icon>
          <scp-counter value=${this.player.score}></scp-counter>
        </h4>

        <p class="game-table__hand-name">
          ${this.table.handPayout?.name}&nbsp;
        </p>

        <div
          class="sidebar__hand-score"
          title=${msg('Current hand chips and multipliers')}
        >
          <span
            class="badge pad-lg badge-info badge-lg hand__chips hand__score"
            title=${msg('Current hand chips')}
          >
            ${this.table.handPayout?.score}
          </span>
          <scp-icon
            sprite="${import.meta.env.BASE_URL}icons/scp-icons.svg"
            icon="x"
            size="1em"
          ></scp-icon>
          <span
            class="badge pad-lg badge-danger badge-lg hand__mult hand__score"
            title=${msg('Current hand multiplier')}
          >
            ${this.table.handPayout?.multiplier}
          </span>
        </div>
      </div>

      <div class="sidebar__player-info">
        <div class="sidebar__player-status">
          <div class="sidebar__player-hands" title=${msg('Hands left')}>
            <scp-icon
              sprite="${import.meta.env.BASE_URL}icons/scp-icons.svg"
              icon="hand"
              size="1.4em"
            ></scp-icon>
            <span class="sidebar__player-hands-value"
              >${this.game.maxHands - this.player.handsPlayed}</span
            >
          </div>
          <div class="sidebar__player-discards" title=${msg('Discards left')}>
            <scp-icon
              class="icon-danger"
              icon="trash-simple"
              sprite="${import.meta.env.BASE_URL}icons/scp-icons.svg"
              size="1.4em"
            ></scp-icon>
            <span class="sidebar__player-discards-value"
              >${this.game.maxDiscards - this.player.discards}</span
            >
          </div>
        </div>

        <div class="sidebar__player-cash surface-elevated">
          <scp-icon
            sprite="${import.meta.env.BASE_URL}icons/scp-icons.svg"
            icon="coins"
            size="1.4em"
          ></scp-icon>
          <p>${this.player?.chips}</p>
        </div>
      </div>
    `;
  }
}

export default SCPSidebar;
customElements.define('scp-sidebar', SCPSidebar);
