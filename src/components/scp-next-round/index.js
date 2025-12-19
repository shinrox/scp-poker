import { PDS } from '@pure-ds/core';
import { html, css } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';

import CoreConsumer from '../core-consumer/index.js';

const styles = PDS.createStylesheet(css`
  :host {
    display: block;
  }

  .next-round__container {
    padding: 0;
    display: grid;
    grid-template-rows: 1fr auto;
  }

  .next-round__content {
    overflow-y: auto;
  }

  .next-round__score-item {
    display: flex;
    justify-content: space-between;
  }

  .next-round__header {
    display: grid;
    justify-content: center;
    grid-auto-flow: column;
    gap: var(--spacing-4);
    text-align: center;

    @media only screen and (min-width: 700px) {
      justify-content: center;
    }
  }

  .next-round__score-footer {
    display: flex;
    justify-content: center;
  }

  .next-round__shop-footer {
    display: flex;
    justify-content: space-between;
  }
`);

class SCPNextRound extends CoreConsumer {
  static properties = {
    activeModal: { type: String, state: true },
    activeModalTab: { type: String, state: true },
    buttons: { type: Array, state: true },
  };

  constructor() {
    super();
    this.adoptConsumers(['ui', 'game', 'player']);
    this.activeModalTab = 'score';

    if (this.ui) {
      this.activeModal = this.ui.activeModal;
      this.activeModalTab = this.ui.activeModalTab;
    }

    this.buttons = [{ label: 'Next round (Enter)' }, { label: 'Quit (Q)' }];
  }

  async connectedCallback() {
    super.connectedCallback();

    await PDS.adoptLayers(
      this.shadowRoot,
      ['tokens', 'primitives', 'components', 'utilities'],
      [styles],
    );
  }

  firstUpdated() {
    this.dialog = this.shadowRoot.getElementById('next-round-modal');
  }

  showModal() {
    this.activeModal = this.ui?.activeModal;
    this.activeModalTab = this.ui?.activeModalTab;

    this.dialog.showModal();
  }

  closeModal() {
    console.log(this.dialog);
    this.dialog.closeModal();
  }

  playNextLevel(ev) {
    this.dispatchEvent(new CustomEvent('nextround', { ...ev, composed: true }));
  }

  showShop() {
    this.activeModalTab = 'shop';
  }

  renderHeader() {
    let title = 'rewards';

    if (this.activeModalTab === 'shop') {
      title = 'shop';
    }

    return html`<h4>${title}</h4>`;
  }

  renderScore() {
    return html`
      <div class="next-round__content">
        <div class="score__wrapper">
          ${this.game.roundScores.map(
            score => html`
              <div class="next-round__score-item">
                <span class="score__item-label">
                  ${unsafeHTML(score.label)}
                </span>
                <pds-icon icon="poker-chip" size="lg"></pds-icon>
                <span class="score__item-value">$${score.chips}</span>
              </div>
            `,
          )}

          <div class="next-round__score-item">
            <span class="score__item-label">Total:</span>
            <span class="score__item-value">$${this.game.totalPayout}</span>
          </div>
        </div>
      </div>
      <div class="next-round__score-footer">
        <button class="btn-primary" type="button" @click=${this.showShop}>
          continue
        </button>
      </div>
    `;
  }

  renderShop() {
    return html`
      <div class="next-round__shop">SHOP CONTENT</div>
      <div class="next-round__shop-footer">
        <button class="btn-outline" type="button" @click=${this.playNextLevel}>
          quit
        </button>
        <button class="btn-primary" type="button" @click=${this.playNextLevel}>
          play next
        </button>
      </div>
    `;
  }

  renderContent() {
    const contentTemplate = {
      score: this.renderScore,
      shop: this.renderShop,
    };

    const content = contentTemplate[this.activeModalTab];

    if (content) {
      return content.call(this);
    }

    return null;
  }

  render() {
    return html`
      <scp-dialog id="next-round-modal" hide-close no-cancel>
        <div slot="header" class="next-round__header">
          ${this.renderHeader()}
        </div>
        <div class="next-round__container container">
          ${this.renderContent()}
        </div>
      </scp-dialog>
    `;
  }
}

export default SCPNextRound;
