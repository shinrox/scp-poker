import { PDS } from '@pure-ds/core';
import { LitElement, html, css, nothing } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { msg } from '@lit/localize';
import { ICONS_SPRITE } from '../../core/utils/paths.js';

/**
 * scp-shop-item — unified card for jokers and vouchers.
 *
 * Properties:
 *   item      {object}  — joker/voucher instance
 *   mode      {string}  — 'catalog' | 'shop' | 'inventory'
 *   no-buy   {boolean}  — whether the buy button is disabled (shop mode)
 *
 * Events:
 *   buy  — { detail: { type, uuid } }
 *   sell — { detail: { type, uuid } }
 *
 * Consumers pass the item type ('jokers'|'vouchers') via the `item-type` attr.
 */

const POWER_COLORS = {
  mult: {
    bg: 'rgba(220,38,38,0.12)',
    border: 'rgba(220,38,38,0.5)',
    text: 'var(--color-mult)',
  },
  chips: {
    bg: 'rgba(37,99,235,0.12)',
    border: 'rgba(37,99,235,0.5)',
    text: 'var(--color-chips)',
  },
  hand: {
    bg: 'rgba(234,179,8,0.12)',
    border: 'rgba(234,179,8,0.5)',
    text: '#ca8a04',
  },
  joker: {
    bg: 'rgba(139,92,246,0.12)',
    border: 'rgba(139,92,246,0.5)',
    text: '#7c3aed',
  },
};

const styles = PDS.createStylesheet(css`
  :host {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-2);
    color: var(--scp-color-card-text);
  }

  h4,
  p {
    color: var(--scp-color-card-text);
  }

  .item-card {
    display: grid;
    grid-template-rows: auto auto 1fr auto;
    gap: var(--spacing-2);
    padding: var(--spacing-3);
    border: 1px solid var(--scp-color-border);
    border-radius: var(--radius-sm);
    background-color: var(--scp-color-card-bg);
    min-height: 220px;
    position: relative;
  }

  .item-card__icon {
    display: flex;
    justify-content: center;
    padding: var(--spacing-2) 0 var(--spacing-1);
  }

  .item-card__name {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--spacing-1);
    margin: 0;
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-semibold);
    text-align: center;
    line-height: 1.3;
  }

  .item-card__desc {
    font-size: 0.72rem;
    line-height: 1.4;
    display: -webkit-box;
    -webkit-line-clamp: 4;
    -webkit-box-orient: vertical;
    overflow: hidden;

    p {
      margin: 0 0 var(--spacing-1);
    }
    p:last-child {
      margin-bottom: 0;
    }
  }

  .item-card__powers {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-1);
    padding-top: var(--spacing-1);
  }

  .power-badge {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 2px var(--spacing-1);
    border-radius: var(--radius-sm);
    border: 1px solid;
    font-size: 0.65rem;
    font-weight: var(--font-weight-bold);
    line-height: 1.2;
    min-width: 36px;
    gap: 1px;
  }

  .power-badge__label {
    font-size: 0.6rem;
    font-weight: var(--font-weight-medium);
    opacity: 0.8;
  }

  .item-card__pair-badge {
    position: absolute;
    top: var(--spacing-1);
    right: var(--spacing-1);
  }

  /* Unknown mystery card */
  .item-card--unknown {
    align-items: center;
    justify-items: center;
    opacity: 0.5;

    .item-card__icon {
      font-size: 2rem;
      line-height: 1;
    }
  }

  /* Action row — outside the card */
  .item-card__action {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--spacing-2);
  }

  .item-card__price {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-semibold);
    color: var(--color-text-primary);
  }
`);

class SCPShopItem extends LitElement {
  static properties = {
    item: { type: Object },
    mode: { type: String }, // 'catalog' | 'shop' | 'inventory'
    noBuy: { type: Boolean, attribute: 'no-buy' },
    itemType: { type: String, attribute: 'item-type' },
  };

  constructor() {
    super();
    this.mode = 'catalog';
    this.noBuy = false;
    this.itemType = 'jokers';
  }

  async connectedCallback() {
    super.connectedCallback();
    await PDS.adoptLayers(
      this.shadowRoot,
      ['tokens', 'primitives', 'components', 'utilities'],
      [styles],
    );
  }

  _dispatch(eventName) {
    this.dispatchEvent(
      new CustomEvent(eventName, {
        bubbles: true,
        composed: true,
        detail: { type: this.itemType, uuid: this.item.uuid },
      }),
    );
  }

  _renderPowerBadge(p) {
    const palette = POWER_COLORS[p.type] || POWER_COLORS.hand;
    return html`
      <span
        class="power-badge"
        style="background:${palette.bg};border-color:${palette.border};color:${palette.text}"
      >
        <span class="power-badge__label">${p.type}</span>
        <span>${p.value}</span>
      </span>
    `;
  }

  _renderUnknown() {
    return html`
      <div class="item-card item-card--unknown">
        <div class="item-card__icon">?</div>
        <h4 class="item-card__name">???</h4>
        <p class="item-card__desc">
          ${msg('Visit the shop to reveal this item.')}
        </p>
        <div class="item-card__powers"></div>
      </div>
    `;
  }

  _renderCard() {
    const { item } = this;
    const pairBadge = item.hasPair
      ? html`
          <span class="item-card__pair-badge">
            <scp-icon
              sprite="${ICONS_SPRITE}"
              icon="link"
              size="sm"
              title="${msg('Pair with other joker to reveal secrets')}"
            ></scp-icon>
          </span>
        `
      : nothing;

    return html`
      <div class="item-card">
        ${pairBadge}
        <div class="item-card__icon">
          <scp-icon
            sprite="${ICONS_SPRITE}"
            icon=${item.icon || 'jester-hat'}
            style=${item.iconColor || ''}
            rotate=${item.iconRotate || '0'}
            size="2.5em"
          ></scp-icon>
        </div>
        <h4 class="item-card__name">${item.name}</h4>
        <div class="item-card__desc">${unsafeHTML(item.description)}</div>
        <div class="item-card__powers">
          ${(item.powerUps || []).map(p => this._renderPowerBadge(p))}
        </div>
      </div>
    `;
  }

  _renderAction() {
    const { item, mode, noBuy } = this;
    if (mode === 'catalog') return nothing;

    const price = html`
      <span class="item-card__price">
        <scp-icon
          sprite="${ICONS_SPRITE}"
          icon="coin-vertical"
          size="sm"
        ></scp-icon>
        ${item.price}
      </span>
    `;

    if (mode === 'shop') {
      return html`
        <div class="item-card__action">
          ${price}
          <button
            class="btn-primary btn-sm"
            ?disabled=${noBuy}
            @click=${() => this._dispatch('buy')}
          >
            ${msg('BUY')}
          </button>
        </div>
      `;
    }

    if (mode === 'inventory') {
      return html`
        <div class="item-card__action">
          ${price}
          <button
            class="btn-primary btn-sm"
            @click=${() => this._dispatch('sell')}
          >
            ${msg('SELL')}
          </button>
        </div>
      `;
    }

    return nothing;
  }

  render() {
    if (!this.item) return nothing;
    const { item } = this;
    const unknown = !item.name || item._catalog_unknown === true;

    if (unknown) return this._renderUnknown();

    return html` ${this._renderCard()} ${this._renderAction()} `;
  }
}

export default SCPShopItem;
customElements.define('scp-shop-item', SCPShopItem);
