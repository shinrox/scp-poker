import { PDS } from '@pure-ds/core';
import { LitElement, html, css } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { msg, updateWhenLocaleChanges } from '@lit/localize';
import { createJokers } from '../../core/jokers/index.js';
import { ICONS_SPRITE } from '../../core/utils/paths.js';
import { isSeen } from '../../core/utils/seenItems.js';


const styles = PDS.createStylesheet(css`
  :host {
    display: block;
  }

  .group {
    margin-bottom: var(--spacing-5);
  }

  .group__title {
    font-size: var(--font-size-sm);
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--color-text-primary);
    margin: 0 0 var(--spacing-3);
    padding-bottom: var(--spacing-2);
    border-bottom: 1px solid var(--scp-color-border);
  }

  .items-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
    gap: var(--spacing-3);
  }

  .shop__item {
    display: grid;
    grid-template-rows: auto 1fr auto;
    gap: var(--spacing-2);
    padding: var(--spacing-3);
    border: 1px solid var(--scp-color-border);
    border-radius: var(--radius-sm);
    min-width: 0;
    overflow: hidden;
    background-color: var(--scp-color-shop-item-bg);
    color: var(--scp-color-shop-item-text);

    h4 {
      text-align: center;
      margin: 0;
      font-size: var(--font-size-sm);
      text-overflow: ellipsis;
      white-space: nowrap;
      overflow: hidden;
      color: inherit;
    }

    .shop__item-icon {
      display: flex;
      justify-content: center;
    }

    .shop__item-desc {
      display: grid;
      gap: var(--spacing-1);

      p {
        margin: 0;
        font-size: 0.72rem;
        line-height: 1.4;
        color: inherit;

        /* truncate long descriptions */
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
    }

    .shop__item-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: var(--spacing-1);
      flex-wrap: wrap;

      scp-power-up { display: flex; }
    }

    .shop__item-price {
      display: flex;
      align-items: center;
      gap: 2px;
      font-size: 0.75rem;
      color: inherit;
      margin-left: auto;
    }
  }
  .shop__item--unknown {
    align-items: center;
    justify-items: center;
    opacity: 0.55;
    .shop__item-icon {
      font-size: 2.2em;
      line-height: 1;
    }
    h4 {
      color: inherit;
      letter-spacing: 0.15em;
    }
  }
`);

const QUALITY_LABELS = {
  0: () => msg('Shop Level 1'),
  1: () => msg('Shop Level 2'),
  2: () => msg('Shop Level 3'),
};

class SCPJokersList extends LitElement {
  constructor() {
    super();
    updateWhenLocaleChanges(this);
    this._jokers = createJokers();
  }

  async connectedCallback() {
    super.connectedCallback();
    await PDS.adoptLayers(
      this.shadowRoot,
      ['tokens', 'primitives', 'components', 'utilities'],
      [styles],
    );
  }

  _grouped() {
    const groups = {};
    for (const joker of this._jokers) {
      const q = joker.quality ?? 0;
      if (!groups[q]) groups[q] = [];
      groups[q].push(joker);
    }
    return groups;
  }

  _renderItem(joker) {
    if (!isSeen(joker)) {
      return html`
        <article class="shop__item shop__item--unknown card surface-overlay">
          <div class="shop__item-icon">?</div>
          <div class="shop__item-desc">
            <h4>???</h4>
            <p>${msg('Visit the shop to reveal this item.')}</p>
          </div>
          <div class="shop__item-footer">
            <span class="shop__item-price">
              <scp-icon sprite="${ICONS_SPRITE}" icon="coin-vertical" size="0.85em"></scp-icon>
              ?
            </span>
          </div>
        </article>
      `;
    }

    const pairIcon = joker.hasPair ? html`<scp-icon sprite="${ICONS_SPRITE}"
      size="sm"
      title="${msg('Pair with other joker to reveal secrets')}"
      icon="info-circle"></scp-icon>` : null

    return html`
      <article class="shop__item card surface-overlay">
        <div class="shop__item-icon">
          <scp-icon
            sprite="${ICONS_SPRITE}"
            icon=${joker.icon || 'jester-hat'}
            style=${joker.iconColor}
            rotate=${joker.iconRotate || '0'}
            size="2.2em"
          ></scp-icon>
        </div>
        <div class="shop__item-desc">
          <h4>${joker.name} ${pairIcon}</h4>
          <p>${unsafeHTML(joker.description)}</p>
        </div>
        <div class="shop__item-footer">
          ${(joker.powerUps || []).map(
            p => html`<scp-power-up show-icon type=${p.type} value=${p.value}></scp-power-up>`,
          )}
          <span class="shop__item-price">
            <scp-icon sprite="${ICONS_SPRITE}" icon="coin-vertical" size="0.85em"></scp-icon>
            ${joker.price}
          </span>
        </div>
      </article>
    `;
  }

  render() {
    const groups = this._grouped();
    return html`
      ${Object.entries(groups)
        .sort(([a], [b]) => Number(a) - Number(b))
        .map(
          ([quality, jokers]) => html`
            <div class="group">
              <p class="group__title">${(QUALITY_LABELS[quality] || QUALITY_LABELS[0])()}</p>
              <div class="items-grid">
                ${jokers.map(j => this._renderItem(j))}
              </div>
            </div>
          `,
        )}
    `;
  }
}

export default SCPJokersList;
customElements.define('scp-jokers-list', SCPJokersList);
