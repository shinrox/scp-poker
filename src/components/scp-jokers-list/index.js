import { PDS } from '@pure-ds/core';
import { LitElement, html, css } from 'lit';
import { msg, updateWhenLocaleChanges } from '@lit/localize';
import { createJokers } from '../../core/jokers/index.js';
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
    color: var(--color-text-secondary);
    margin: 0 0 var(--spacing-3);
    padding-bottom: var(--spacing-2);
    border-bottom: 1px solid var(--scp-color-border);
  }

  .items-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: var(--spacing-3);
    justify-content: center;

    @media only screen and (min-width: 480px) {
      grid-template-columns: repeat(auto-fit, minmax(130px, 160px));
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

  render() {
    const groups = this._grouped();
    return html`
      ${Object.entries(groups)
        .sort(([a], [b]) => Number(a) - Number(b))
        .map(
          ([quality, jokers]) => html`
            <div class="group">
              <p class="group__title">
                ${(QUALITY_LABELS[quality] || QUALITY_LABELS[0])()}
              </p>
              <div class="items-grid">
                ${jokers.map(j => {
                  const item = isSeen(j)
                    ? j
                    : Object.assign(Object.create(j), {
                        _catalog_unknown: true,
                      });
                  return html`<scp-shop-item
                    .item=${item}
                    mode="catalog"
                    item-type="jokers"
                  ></scp-shop-item>`;
                })}
              </div>
            </div>
          `,
        )}
    `;
  }
}

export default SCPJokersList;
customElements.define('scp-jokers-list', SCPJokersList);
