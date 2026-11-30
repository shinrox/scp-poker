import { PDS } from '@pure-ds/core';
import { html, css } from 'lit';
import CoreConsumer from '../core-consumer/index.js';

const styles = PDS.createStylesheet(css`
  :host {
    display: grid;
    grid-template-columns: 1fr;
    grid-auto-rows: auto;
    grid-auto-flow: row;
    max-width: 1110px;
    margin: 0 auto;
    row-gap: var(--spacing-2);
  }

  h3 {
    padding: var(--spacing-2);
    text-align: center;
  }

  .card-container {
    display: grid;
    align-items: flex-start;
    justify-content: flex-start;
    grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
    gap: var(--spacing-1);

    &:first-child {
      margin-top: 5em;
    }
  }
`);

class SCPDeckInfo extends CoreConsumer {
  constructor() {
    super();
    this.adoptConsumer('ui');
  }

  async connectedCallback() {
    super.connectedCallback();

    await PDS.adoptLayers(
      this.shadowRoot,
      ['tokens', 'primitives', 'components', 'utilities'],
      [styles],
    );
  }

  // eslint-disable-next-line class-methods-use-this
  renderCards(cards) {
    return cards.map(
      card => html`
        <scp-card
          class="scp-card"
          suit=${card.suit}
          placeholder
          static
          chips=${card.chips}
          label=${card.displayValue}
          ?disabled=${card.graveyard}
          lvl=${card.lvl}
        ></scp-card>
      `,
    );
  }

  renderSuits() {
    const suits = Object.values(this.ui?.mappedCards || {});
    return suits.map(
      cards =>
        html`<div class="card-container">
          ${this.renderCards(Object.values(cards))}
        </div>`,
    );
  }

  render() {
    return html` ${this.renderSuits()} `;
  }
}

export default SCPDeckInfo;
customElements.define('scp-deck-info', SCPDeckInfo);
