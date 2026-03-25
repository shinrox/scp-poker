import { PDS } from '@pure-ds/core';
import { html, css } from 'lit';

import CoreConsumer from '../core-consumer/index.js';

const styles = PDS.createStylesheet(css`
  :host {
    display: block;
    color: var(--color-text-primary);
  }

  .game-over__container {
    padding: 0;
    display: grid;
    grid-template-rows: 1fr auto;
    overflow: hidden;
    height: 100%;
  }

  .game-over__content {
    overflow-y: auto;
    height: 100%;
  }

  .game-over__score-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px;
    border-bottom: 1px solid var(--scp-color-border);
  }

  .score__round {
    border: 2px solid var(--scp-color-border);
    padding: 10px;
    border-radius: var(--radius-sm);
    margin: 10px 0;
    vertical-align: middle;
    display: flex;
    align-items: center;
    flex-direction: column;
  }

  .game-over__header {
    display: grid;
    justify-content: center;
    grid-auto-flow: column;
    gap: var(--spacing-4);
    text-align: center;
    align-items: center;
    grid-template-columns: 1fr auto;

    h4 {
      grid-column: 1 / -1;
      grid-row: 1;
    }

    .header__icon {
      justify-self: flex-end;
      grid-column: 2;
      grid-row: 1;
    }
  }

  .game-over__footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
`);

class SCPGameOver extends CoreConsumer {
  static properties = {
    activeModal: { type: String, state: true },
    activeModalTab: { type: String, state: true },
  };

  constructor() {
    super();
    this.adoptConsumers(['ui', 'game', 'player']);
    this.activeModal = 'game-over';
    this.activeModalTab = 'score';

    if (this.ui) {
      this.activeModal = this.ui.activeModal;
      this.activeModalTab = this.ui.activeModalTab;
    }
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
    this.dialog = this.shadowRoot.getElementById('game-over-modal');
  }

  showModal() {
    this.activeModal = this.ui?.activeModal;
    this.activeModalTab = this.ui?.activeModalTab;

    this.dialog.showModal();
  }

  closeModal() {
    this.dialog.closeModal();
  }

  playNextLevel(ev) {
    this.dispatchEvent(new CustomEvent('nextround', { ...ev, composed: true }));
  }

  showShop() {
    this.activeModalTab = 'shop';
  }

  toggleInventory() {
    if (this.activeModalTab === 'inventory') {
      this.showShop();
      return;
    }

    this.activeModalTab = 'inventory';
  }

  onBuy(ev, type) {
    this.dispatchEvent(
      new CustomEvent('buy', {
        ...ev,
        bubbles: true,
        composed: true,
        detail: {
          uuid: ev.target.getAttribute('data-uuid'),
          type,
        },
      }),
    );
  }

  onSell(ev, type) {
    this.dispatchEvent(
      new CustomEvent('sell', {
        ...ev,
        bubbles: true,
        composed: true,
        detail: {
          uuid: ev.target.getAttribute('data-uuid'),
          type,
        },
      }),
    );
  }

  buyJoker(ev) {
    this.onBuy(ev, 'jokers');
  }

  buyVoucher(ev) {
    this.onBuy(ev, 'vouchers');
  }

  buyConsumable(ev) {
    this.onBuy(ev, 'consumables');
  }

  sellJoker(ev) {
    this.onSell(ev, 'jokers');
  }

  sellConsumable(ev) {
    this.onSell(ev, 'consumables');
  }

  quitGame() {
    this.closeModal();
    this.dispatchEvent(
      new CustomEvent('quitgame', { bubbles: true, composed: true }),
    );
  }

  restart() {
    this.closeModal();
    this.dispatchEvent(
      new CustomEvent('restart', { bubbles: true, composed: true }),
    );
  }

  renderHeader() {
    return html`<h4>GAME OVER</h4>
      <span class="header__icon">
        <pds-icon
          sprite="/public/icons/scp-icons.svg"
          size="30px"
          icon="poker-chip-fill"
        ></pds-icon>
        ${this.player.score}
      </span>`;
  }

  renderScore() {
    return html`
      <div class="game-over__content">
        <div class="score__wrapper">
          <p class="game-over__score-item surface-description">
            <strong class="score__item-label surface-title">ROUND</strong>
            ROUND ${this.game.round}
            <span class="score__item-value"> ${this.game.round} </span>
          </p>

          ${this.game.roundScores.map(
            score => html`
              <p class="next-round__score-item surface-description">
                <strong class="score__item-label surface-title">
                  ${score.label}
                </strong>
                <span class="score__item-value">
                  <pds-icon
                    sprite="/public/icons/scp-icons.svg"
                    icon="coin-vertical"
                  ></pds-icon>
                  ${score.chips}
                </span>
              </p>
            `,
          )}
        </div>
      </div>
    `;
  }

  render() {
    return html`
      <scp-dialog id="game-over-modal" hide-close no-cancel>
        <div slot="header" class="game-over__header">
          ${this.renderHeader()}
        </div>
        <div class="game-over__container surface-base">
          ${this.renderScore()}
        </div>
        <div class="game-over__footer">
          <button class="btn-secondary" type="button" @click=${this.quitGame}>
            QUIT
          </button>

          <button class="btn-primary" type="button" @click=${this.restart}>
            RESTART
          </button>
        </div>
      </scp-dialog>
    `;
  }
}

export default SCPGameOver;
