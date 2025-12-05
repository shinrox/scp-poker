import { PDS } from 'pure-ds';
import { html, LitElement } from 'lit';

import { sidebarStyles } from './styles.css.js';

export class CustomSidebar extends LitElement {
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
      <div id="sidebar">
        <div class="sidebar__header">
          <p class="score">Score</p>
          <span class="score__values">0/1000</span>
        </div>

        <div class="sidebar__content">
          <p>Content</p>
        </div>

        <div class="sidebar__footer">
          <div class="sidebar__footer-actions">
            <button class="btn-primary" type="button">Info</button>
            <button class="btn-outline" type="button">Options</button>
          </div>
          <div class="player-info">
            <div class="player-info__cash">$0</div>
            <div class="player-info__hands">
              <p>Hands</p>
              <span class="player-info__hands-value">5/5</span>
            </div>
            <div class="player-info__discards">
              <p>Discards</p>
              <span class="player-info__discards-value">1/3</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }
}

export default CustomSidebar;
