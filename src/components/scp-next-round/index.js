import { PDS } from '@pure-ds/core';
import { html, css } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { msg, str } from '@lit/localize';

import CoreConsumer from '../core-consumer/index.js';
import { ICONS_SPRITE } from '../../core/utils/paths.js';

const renderScoreLabel = score => {
  switch (score.id) {
    case 'round-bonus':
      return html`
        <div class="score__round">
          <span>${msg('score at least')}</span>
          <b>
            <scp-icon
              sprite="${ICONS_SPRITE}"
              icon="poker-chip-fill"
            ></scp-icon>
            ${score.params.targetScore}
          </b>
        </div>
      `;
    case 'hands-left':
      return msg(str`${score.params.handsLeft} hands left [$1 per hand]`);
    case 'no-discard':
      return msg('No discard used');
    default:
      throw new Error(`Unknown round score ID: ${score.id}`);
  }
};

const styles = PDS.createStylesheet(css`
  :host {
    display: block;
    color: var(--color-text-primary);
  }

  .next-round__container {
    padding: 0;
    display: grid;
    grid-template-rows: 1fr auto;
    overflow: hidden;
    height: 100%;
  }

  .next-round__content {
    overflow-y: auto;
    height: 100%;
  }

  .next-round__score-item {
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

  .next-round__header {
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

  .next-round__score-footer {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: var(--spacing-3) 0;
  }

  .next-round__shop,
  .next-round__inventory {
    display: grid;
    justify-content: center;
    align-items: start;
    grid-template-columns: 1fr;
    grid-template-rows: max-content;
    grid-auto-rows: max-content;
    overflow: auto;
    height: 100%;
    opacity: 0;
    visibility: hidden;
    transition: opacity 0.3s ease-in-out 0.1s;

    &.show {
      opacity: 1;
      visibility: visible;
    }
  }

  .next-round__shop-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: var(--spacing-2) 0;
  }

  .shop__container {
    width: 100%;
    display: grid;
    grid-template-columns: 1fr;

    &[empty] {
      justify-self: stretch;
    }

    .shop__items-row {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: var(--spacing-3);
      justify-content: center;

      @media only screen and (min-width: 480px) {
        grid-template-columns: repeat(auto-fit, minmax(130px, 160px));
      }
    }
  }

  .shop__placeholder,
  .inventory__placeholder {
    height: 100px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  @starting-style {
    .next-round__shop.show {
      opacity: 0;
      visibility: hidden;
    }

    .next-round__inventory.show {
      opacity: 0;
      visibility: hidden;
    }
  }
`);

class SCPNextRound extends CoreConsumer {
  static properties = {
    activeModal: { type: String, state: true },
    activeModalTab: { type: String, state: true },
  };

  constructor() {
    super();
    this.adoptConsumers(['ui', 'game', 'player']);
    this.activeModal = 'next-round';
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
    this.dialog = this.shadowRoot.getElementById('next-round-modal');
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

  quitGame() {
    this.closeModal();
    this.dispatchEvent(
      new CustomEvent('quitgame', { bubbles: true, composed: true }),
    );
  }

  renderHeader() {
    let title = msg(str`ROUND ${this.game.round}`);
    let icon = 'poker-chip-fill';
    let info = this.player.roundScore;

    if (this.activeModalTab === 'shop') {
      title = msg('SHOP');
      icon = 'coins';
      info = this.player.chips;
    }

    if (this.activeModalTab === 'inventory') {
      title = msg('INVENTORY');
      icon = 'coins';
      info = this.player.chips;
    }

    return html`<h4>${title}</h4>
      <span class="header__icon">
        <scp-icon
          sprite="${ICONS_SPRITE}"
          size="30px"
          icon="${icon}"
        ></scp-icon>
        ${info}
      </span>`;
  }

  shopItem(tab, type, items, canBuy = true) {
    if (!items.length) {
      return html`
        <div class="${tab}__empty ${tab}__placeholder">
          <span>${msg('no')} ${type}</span>
        </div>
      `;
    }
    const mode = tab === 'inventory' ? 'inventory' : 'shop';
    return repeat(
      items,
      item => item.id,
      item => {
        const buyEnabled = canBuy && !item.sold;
        const hasChips = item.price <= this.player.chips;
        const noBuy = !buyEnabled || !hasChips;

        return html`
          <scp-shop-item
            .item=${item}
            mode=${mode}
            item-type=${type}
            ?no-buy=${noBuy}
          ></scp-shop-item>
        `;
      },
    );
  }

  renderScore() {
    return html`
      <div class="next-round__content">
        <div class="score__wrapper">
          ${this.game.roundScores.map(
            score => html`
              <p class="next-round__score-item surface-description">
                <strong class="score__item-label surface-title">
                  ${renderScoreLabel(score)}
                </strong>
                <span class="score__item-value">
                  <scp-icon
                    sprite="${ICONS_SPRITE}"
                    icon="coin-vertical"
                  ></scp-icon>
                  ${score.chips}
                </span>
              </p>
            `,
          )}
        </div>
      </div>
      <div class="next-round__score-footer">
        <button class="btn-primary" type="button" @click=${this.showShop}>
          ${msg('CASH OUT')}
          <scp-icon sprite="${ICONS_SPRITE}" icon="coins"></scp-icon>
          ${this.game.totalPayout}
        </button>
      </div>
    `;
  }

  renderShop() {
    return html`
      <div class="next-round__shop show">
        <div class="shop__container">
          <h3>${msg('Jokers')}</h3>
          <div class="shop__items-row">
            ${this.shopItem(
              'shop',
              'jokers',
              this.game.jokers,
              this.game.maxPlayerJokers > this.player.jokers.length,
            )}
          </div>
        </div>

        <div class="shop__container">
          <h3>${msg('Vouchers')}</h3>
          <div class="shop__items-row">
            ${this.shopItem('shop', 'vouchers', this.game.vouchers)}
          </div>
        </div>
      </div>
      <div class="next-round__shop-footer">
        <button
          class="btn-outline"
          type="button"
          @click=${this.toggleInventory}
        >
          ${this.activeModalTab === 'shop' ? msg('inventory') : msg('shop')}
        </button>
        <button class="btn-primary" type="button" @click=${this.playNextLevel}>
          ${msg('play next')}
        </button>
      </div>
    `;
  }

  renderInventory() {
    return html`
      <div class="next-round__inventory show">
        <div class="shop__container" ?empty=${!this.player.jokers.length}>
          <h3>${msg('Jokers')}</h3>
          <div class="shop__items-row">
            ${this.shopItem('inventory', 'jokers', this.player.jokers)}
          </div>
        </div>

        <div class="shop__container" ?empty=${!this.player.vouchers.length}>
          <h3>${msg('Vouchers')}</h3>
          <div class="shop__items-row">
            ${this.shopItem('inventory', 'vouchers', this.player.vouchers)}
          </div>
        </div>
      </div>
      <div class="next-round__shop-footer">
        <button
          class="btn-outline"
          type="button"
          @click=${this.toggleInventory}
        >
          ${this.activeModalTab === 'shop' ? msg('inventory') : msg('shop')}
        </button>
        <button class="btn-primary" type="button" @click=${this.playNextLevel}>
          ${msg('play next')}
        </button>
      </div>
    `;
  }

  renderContent() {
    const contentTemplate = {
      score: this.renderScore,
      shop: this.renderShop,
      inventory: this.renderInventory,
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
        <div class="next-round__container surface-base">
          ${this.renderContent()}
        </div>
      </scp-dialog>
    `;
  }
}

export default SCPNextRound;
customElements.define('scp-next-round', SCPNextRound);
