import { PDS } from 'pure-ds';
import { html, LitElement } from 'lit';

import { sidebarStyles } from './styles.css.js';

const goBack = () => {
  window.history.pushState({}, '', '/');
};

export class CustomSidebar extends LitElement {
  static properties = {
    gameState: { type: Object },
  };

  constructor() {
    super();
    this.targetScore = 1000;
    this.currScore = 0;
    this.currCash = 0;
    this.maxHands = 5;
    this.maxDiscards = 3;
    this.currHands = 3;
    this.currDiscards = 2;

    console.log(this.gameState);
  }

  async connectedCallback() {
    super.connectedCallback();

    await PDS.adoptLayers(
      this.shadowRoot,
      ['tokens', 'primitives', 'components'],
      [sidebarStyles],
    );
  }

  render() {
    return html`
      <div class="sidebar__header">
        <p class="score">Score</p>
        <span class="score__values"
          >${this.gameState.currScore}/${this.gameState.targetScore}</span
        >
      </div>

      <div class="sidebar__content">
        <p>Content</p>
      </div>

      <div class="sidebar__footer">
        <div class="sidebar__footer-actions">
          <button class="btn-primary" type="button">Info</button>
          <button class="btn-outline" type="button" @click=${goBack}>
            Sair
          </button>
        </div>
        <div class="player-info">
          <div class="player-info__cash">$${this.gameState.currCash}</div>
          <div class="player-info__hands">
            <p>Hands</p>
            <span class="player-info__hands-value"
              >${this.gameState.currHands}/${this.gameState.maxHands}</span
            >
          </div>
          <div class="player-info__discards">
            <p>Discards</p>
            <span class="player-info__discards-value"
              >${this.gameState.currDiscards}/${this.gameState
                .maxDiscards}</span
            >
          </div>
        </div>
      </div>
    `;
  }
}

export default CustomSidebar;
