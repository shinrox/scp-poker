import { PDS } from '@pure-ds/core';
import { html, css } from 'lit';
import { msg } from '@lit/localize';

import CoreConsumer from '../core-consumer/index.js';
import { ICONS_SPRITE } from '../../core/utils/paths.js';

const styles = PDS.createStylesheet(css`
  :host {
    display: block;
    color: var(--color-text-primary);
  }

  .game-over__container {
    padding: var(--spacing-3) 0;
    display: flex;
    overflow-y: auto;
    height: 100%;
    flex-direction: column;
    border-radius: var(--radius-sm);
  }

  .game-over__container-content {
    padding: var(--spacing-2) var(--spacing-2);
    display: flex;
    gap: var(--spacing-3);
    flex-direction: column;
    border-radius: var(--radius-sm);
  }

  /* Full-width stat row */
  .stat-row {
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
    padding: var(--spacing-2) var(--spacing-3);
    border: 1px solid var(--scp-color-border);
    border-radius: var(--radius-sm);
    background: var(--surface-overlay-bg);
    gap: var(--spacing-3);
  }

  .stat-row--wide {
    grid-column: 1 / -1;
  }

  .stat-label {
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);
  }

  .stat-value {
    display: flex;
    align-items: center;
    gap: var(--spacing-1);
    font-weight: var(--font-weight-bold);
    font-size: var(--font-size-sm);
    background: var(--surface-secondary);
    border: 1px solid var(--scp-color-border);
    border-radius: var(--radius-sm);
    padding: 2px var(--spacing-2);
    white-space: nowrap;
  }

  /* 2-column grid for smaller stats */
  .stats-grid {
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: var(--spacing-2);
  }

  /* Bottom row: left column stats + right death icon */
  .stats-bottom {
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: var(--spacing-2);
    align-items: start;
  }

  .stats-bottom-left {
    display: grid;
    gap: var(--spacing-2);
    height: 100%;
  }

  .death-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid var(--scp-color-border);
    border-radius: var(--radius-sm);
    background: var(--surface-overlay-bg);
    padding: var(--spacing-1);
    aspect-ratio: 1;
    min-width: 80px;
  }

  .game-over__header {
    display: grid;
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

  getMostPlayedHand() {
    const pt = this.table?.payoutTable;
    if (!pt) return null;
    let best = null;
    let max = 0;
    for (const [rank, data] of Object.entries(pt)) {
      if ((data.timesPlayed || 0) > max) {
        max = data.timesPlayed;
        best = { name: data.name, count: max, rank };
      }
    }
    return best;
  }

  renderScore() {
    const bestScore = this.getMaxRoundScore();
    const mostPlayed = this.getMostPlayedHand();
    const playedCount = this.player?.playedCount ?? 0;
    const discardsCount = this.player?.discardsCount ?? 0;
    const round = this.game?.round ?? 1;
    const playerChips = this.player?.chips ?? 0;
    const moneySpent = this.player?.moneySpent ?? 0;
    const itemsBought = this.player?.itemsBought ?? 0;

    return html`
      <div class="game-over__container-content surface-elevated">
        <!-- Best Hand — full width -->
        <div class="stat-row stat-row--wide">
          <span class="stat-label">${msg('Best Hand')}</span>
          <span class="stat-value">
            <scp-icon
              sprite="${ICONS_SPRITE}"
              icon="coin-vertical"
              size="sm"
            ></scp-icon>
            ${bestScore}
          </span>
        </div>

        <!-- Most Played Hand — full width -->
        <div class="stat-row stat-row--wide">
          <span class="stat-label">${msg('Most Played Hand')}</span>
          <span class="stat-value">
            ${mostPlayed
              ? html`${mostPlayed.name} (${mostPlayed.count})`
              : msg('—')}
          </span>
        </div>

        <!-- 2-column grid -->
        <div class="stats-grid">
          <div class="stat-row">
            <span class="stat-label">${msg('Hands Played')}</span>
            <span class="stat-value">${playedCount}</span>
          </div>
          <div class="stat-row">
            <span class="stat-label">${msg('Round')}</span>
            <span class="stat-value">${round}</span>
          </div>
          <div class="stat-row">
            <span class="stat-label">${msg('Discards used')}</span>
            <span class="stat-value">${discardsCount}</span>
          </div>
          <div class="stat-row">
            <span class="stat-label">${msg('Coins')}</span>
            <span class="stat-value">${playerChips}</span>
          </div>
        </div>

        <!-- Bottom: left stats + death icon -->
        <div class="stats-bottom">
          <div class="stats-bottom-left">
            <div class="stat-row">
              <span class="stat-label">${msg('Money Spent')}</span>
              <span class="stat-value">
                <scp-icon
                  sprite="${ICONS_SPRITE}"
                  icon="coin-vertical"
                  size="sm"
                ></scp-icon>
                ${moneySpent}
              </span>
            </div>
            <div class="stat-row">
              <span class="stat-label">${msg('Shop Items')}</span>
              <span class="stat-value">${itemsBought}</span>
            </div>
          </div>
          <div class="death-icon">
            <scp-icon
              sprite="${ICONS_SPRITE}"
              icon="smiley-x-eyes"
              size="5em"
            ></scp-icon>
          </div>
        </div>
      </div>
    `;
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
    return html`<h4>${msg('GAME OVER')}</h4>`;
  }

  render() {
    return html`
      <scp-dialog id="game-over-modal" hide-close no-cancel size="sm">
        <div slot="header" class="game-over__header">
          ${this.renderHeader()}
        </div>
        <div class="game-over__container">${this.renderScore()}</div>
        <div class="game-over__footer">
          <button class="btn-outline" type="button" @click=${this.quitGame}>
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
