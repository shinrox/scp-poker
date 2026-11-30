import { PDS } from '@pure-ds/core';
import { html, css } from 'lit';
import { msg } from '@lit/localize';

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

  .game-over__stats {
    display: grid;
    gap: var(--spacing-4);
    margin-bottom: var(--spacing-6);
  }

  .game-over__stat-item {
    display: grid;
    gap: var(--spacing-2);
    padding: var(--spacing-4);
    border: 1px solid var(--scp-color-border);
    border-radius: var(--radius-sm);
    background: var(--surface-emphasis);
  }

  .game-over__stat-key {
    font-size: var(--font-size-sm);
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--color-text-secondary);
  }

  .game-over__stat-value {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--spacing-3);
    font-size: var(--font-size-lg);
    font-weight: 700;
  }

  .game-over__history {
    display: grid;
    gap: var(--spacing-4);
  }

  .summary__card-list {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-2);
    margin: 0.5rem 0 0;
  }

  .summary__card {
    padding: 0.35rem 0.6rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--scp-color-border);
    background: var(--surface-secondary);
    font-feature-settings: 'tnum';
  }

  .summary__card--scoring {
    background: var(--surface-emphasis);
    border-color: var(--color-success-500);
  }

  .score__round-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--spacing-3);
    margin-bottom: var(--spacing-3);
  }

  .score__round-footer {
    display: flex;
    justify-content: flex-end;
    font-weight: 700;
    gap: var(--spacing-2);
  }
`);

class SCPGameOver extends CoreConsumer {
  static properties = {
    activeModal: { type: String, state: true },
    activeModalTab: { type: String, state: true },
  };

  constructor() {
    super();
    this.adoptConsumers(['ui', 'game', 'player', 'table']);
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

  getGameHistory() {
    return Array.isArray(this.game?.gameHistory) ? this.game.gameHistory : [];
  }

  getMaxRoundScore() {
    const history = this.getGameHistory();
    if (!history.length) {
      return 0;
    }

    return history.reduce((max, entry) => Math.max(max, entry.payout || 0), 0);
  }

  getLastRoundScore() {
    const history = this.getGameHistory();
    if (!history.length) {
      return 0;
    }

    return history[history.length - 1].payout || 0;
  }

  static formatCard(card) {
    return `${card.label}${card.suit.toUpperCase()}`;
  }

  getHandName(rank) {
    return this.table?.payoutTable?.[rank]?.name || msg('Unknown hand');
  }

  renderHistory() {
    const history = this.getGameHistory();

    if (!history.length) {
      return html`<p class="surface-description">
        ${msg('No hands were played this game.')}
      </p>`;
    }

    return html`
      <div class="game-over__history">
        ${history.map(
          entry => html`
            <article class="score__round surface-card">
              <div class="score__round-header">
                <span>${msg('Round')} ${entry.round}</span>
                <span class="badge badge-info"
                  >${this.getHandName(entry.rank)}</span
                >
              </div>

              <div class="summary__card-list">
                ${entry.hand.map(
                  card => html`
                    <span
                      class="summary__card ${card.scoring
                        ? 'summary__card--scoring'
                        : ''}"
                      >${SCPGameOver.formatCard(card)}</span
                    >
                  `,
                )}
              </div>

              <div class="score__round-footer">
                <span>${msg('Round score')}</span>
                <span>
                  <scp-icon
                    sprite="${import.meta.env.BASE_URL}icons/scp-icons.svg"
                    icon="coin-vertical"
                  ></scp-icon>
                  ${entry.payout}
                </span>
              </div>
            </article>
          `,
        )}
      </div>
    `;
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
    return html`<h4>${msg('GAME OVER')}</h4>
      <span class="header__icon">
        <scp-icon
          sprite="${import.meta.env.BASE_URL}icons/scp-icons.svg"
          size="30px"
          icon="poker-chip-fill"
        ></scp-icon>
        ${this.player.score}
      </span>`;
  }

  renderScore() {
    const history = this.getGameHistory();

    return html`
      <div class="game-over__content">
        <div class="game-over__stats">
          <div class="game-over__stat-item surface-description">
            <span class="game-over__stat-key">${msg('Played hands')}</span>
            <span class="game-over__stat-value">${history.length}</span>
          </div>
          <div class="game-over__stat-item surface-description">
            <span class="game-over__stat-key">${msg('Max round score')}</span>
            <span class="game-over__stat-value">
              <scp-icon
                sprite="${import.meta.env.BASE_URL}icons/scp-icons.svg"
                icon="coin-vertical"
              ></scp-icon>
              ${this.getMaxRoundScore()}
            </span>
          </div>
          <div class="game-over__stat-item surface-description">
            <span class="game-over__stat-key">${msg('Last round score')}</span>
            <span class="game-over__stat-value">
              <scp-icon
                sprite="${import.meta.env.BASE_URL}icons/scp-icons.svg"
                icon="coin-vertical"
              ></scp-icon>
              ${this.getLastRoundScore()}
            </span>
          </div>
          <div class="game-over__stat-item surface-description">
            <span class="game-over__stat-key">${msg('Final player score')}</span>
            <span class="game-over__stat-value">
              <scp-icon
                sprite="${import.meta.env.BASE_URL}icons/scp-icons.svg"
                icon="poker-chip-fill"
              ></scp-icon>
              ${this.player.score}
            </span>
          </div>
        </div>

        ${this.renderHistory()}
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
            ${msg('QUIT')}
          </button>

          <button class="btn-primary" type="button" @click=${this.restart}>
            ${msg('RESTART')}
          </button>
        </div>
      </scp-dialog>
    `;
  }
}

export default SCPGameOver;
customElements.define('scp-game-over', SCPGameOver);
