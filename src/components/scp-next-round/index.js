import { PDS } from '@pure-ds/core';
import { html, css } from 'lit';
import { msg, str } from '@lit/localize';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';

import CoreConsumer from '../core-consumer/index.js';
import { ICONS_SPRITE } from '../../core/utils/paths.js';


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

    &[empty] {
      justify-self: stretch;
    }

    .shop__items-row {
      display: flex;
      flex-direction: row;
      gap: var(--spacing-3);
      overflow-x: auto;
      padding-bottom: var(--spacing-2);
    }
  }

  .shop__placeholder,
  .inventory__placeholder {
    min-width: 250px;
    height: 100px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .shop__item {
    min-width: 150px;
    max-width: 200px;
    flex-shrink: 0;
    display: grid;
    grid-template-rows: auto 1fr auto;
    margin-bottom: 0;
    border: 1px solid var(--scp-color-border);
    border-radius: var(--radius-sm);
    padding: var(--spacing-3);
    grid-template-columns: 1fr;
    gap: var(--spacing-2);
    justify-items: center;
    background-color: var(--scp-color-shop-item-bg);
    color: var(--scp-color-shop-item-text);

    h4 {
      text-align: center;
      margin: 0;
      text-overflow: ellipsis;
      white-space: nowrap;
      overflow: hidden;
      color: inherit;
    }

    .shop__item-desc {
      display: grid;
      grid-template-rows: auto 1fr;
      gap: var(--spacing-2);
      align-items: center;
      justify-content: center;
      align-self: stretch;

      p {
        margin: 0;
        color: inherit;
      }
    }

    .shop__item-footer {
      justify-content: space-between;
      align-items: center;

      scp-power-up {
        display: flex;
      }
    }

    @media only screen and (min-width: 700px) {
      min-width: 250px;
      grid-template-columns: auto 1fr;
      grid-template-rows: 1fr;
      align-items: center;

      .shop__item-footer {
        grid-row: 2;
        grid-column: 1 / span 3;
      }
    }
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

  renderHeader() {
    let title = msg(str`ROUND ${this.game.round}`);
    let icon = 'poker-chip-fill';
    let info = this.player.score;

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

  buyButton(type, item, canBuy = true) {
    const method = {
      vouchers: this.buyVoucher,
      jokers: this.buyJoker,
    };

    let buyLabel = html`
      ${msg('BUY')}
      <scp-icon
        sprite="${ICONS_SPRITE}"
        icon="coin-vertical"
        size="sm"
      ></scp-icon>
      ${item.price}
    `;

    if (item.sold) {
      buyLabel = msg('SOLD');
    }

    return html`<button
      data-uuid=${item.uuid}
      ?disabled=${!canBuy || item.sold || item.price > this.player.chips}
      class="btn-primary btn-sm"
      type="button"
      @click=${method[type]}
    >
      ${buyLabel}
    </button>`;
  }

  sellButton(type, item) {
    if (!item.canSell) {
      return '';
    }

    const method = {
      jokers: this.sellJoker,
      consumables: this.sellConsumable,
    };

    return html`<button
      data-uuid=${item.uuid}
      class="btn-primary btn-sm"
      type="button"
      @click=${method[type]}
    >
      ${msg('SELL')}
      <scp-icon
        sprite="${ICONS_SPRITE}"
        icon="coin-vertical"
        size="sm"
      ></scp-icon>
      ${item.price}
    </button>`;
  }

  shopItem(tab, type, items, canBuy) {
    let buttonMethod = this.buyButton;

    if (tab === 'inventory') {
      buttonMethod = this.sellButton;
    }

    if (!items.length) {
      return html`
        <div class="${tab}__empty ${tab}__placeholder">
          <span>${msg('no')} ${type}</span>
        </div>
      `;
    }

    const pairIcon = html`<scp-icon sprite="${ICONS_SPRITE}"
          size="sm"
          title="${msg('Pair with other joker to reveal secrets')}"
          icon="info-circle"></scp-icon>`

    return html`
      ${items.map(
        item => {
          const pairInfoIcon = item.hasPair ? pairIcon : null;

          return html`
          <article class="shop__item">
            <scp-icon
              rotate=${item.iconRotate}
              ?data-hidden=${!!item.icon}
              sprite="${ICONS_SPRITE}"
              icon=${item.icon}
              style=${item.iconColor}
              size="3.5em"
            ></scp-icon>

            <div class="shop__item-desc">
              <h4 class="surface-title">${item.name} ${pairInfoIcon}</h4>
              <p class="surface-description">${unsafeHTML(item.description)}</p>
            </div>

            <div
              class="flex justify-center items-center align-center gap-sm shop__item-footer"
            >
              <span class="shop__item-bonus">
                ${item.powerUps.map(
                  powerUp => html`
                    <scp-power-up
                      ?show-icon=${powerUp.icon}
                      icon-rotate=${powerUp.iconRotate}
                      type=${powerUp.type}
                      value="${powerUp.value}"
                    ></scp-power-up>
                  `,
                )}
              </span>
              ${buttonMethod.call(this, type, item, canBuy)}
            </div>
          </article>
        `
        },
      )}
    `;
  }

  renderScore() {
    return html`
      <div class="next-round__content">
        <div class="score__wrapper">
          ${this.game.roundScores.map(
            score => html`
              <p class="next-round__score-item surface-description">
                <strong class="score__item-label surface-title">
                  ${unsafeHTML(score.label)}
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
          <scp-icon
            sprite="${ICONS_SPRITE}"
            icon="coins"
          ></scp-icon>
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
              this.player.jokers.length < this.game.maxPlayerJokers,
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
