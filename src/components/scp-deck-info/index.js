import { PDS } from 'pure-ds';
import { html, css } from 'lit';
import CoreConsumer from '../core-consumer/index.js';

const styles = PDS.createStylesheet(css`
  :host {
    margin-top: var(--spacing-8);
    display: block;
  }

  .card-container {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    margin-top: -1.2em;

    .scp-card {
      margin-left: -1.4em;
    }

    @media only screen and (min-width: 1078px) {
      margin-left: 1.4em;
      justify-content: center;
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
          label=${card.displayValue}
          ?disabled=${card.graveyard}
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
    return html`${this.renderSuits()}`;
  }
}

export default SCPDeckInfo;
