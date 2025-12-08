import { PDS } from 'pure-ds';
import { html } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import CoreConsumer from '../../components/core-consumer/index.js';
import { consumerProperties } from '../../components/core-consumer/properties.js';

const styles = PDS.createStylesheet(`
  :host {
    display: grid;
    width: 100vw;
    height: 100vh;
    grid-template-columns: 280px 1fr;
    grid-template-rows: 1fr;
  }

  #game-table {
    display: grid;
    align-content: end;
  }

  .played-cards {
    width: 100%;
    height: 200px;
    overflow-x: auto;
    align-items: center;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(70px, 1fr));
    grid-template-rows: 1fr;
    grid-auto-rows: 0;
    gap: var(--spacing-3);
    padding: 0 var(--spacing-4);
  }
`);

export class ViewGame extends CoreConsumer {
  static properties = {
    ...consumerProperties,
  };

  async connectedCallback() {
    super.connectedCallback();

    await PDS.adoptLayers(
      this.shadowRoot,
      ['tokens', 'primitives', 'components', 'utilities'],
      [styles],
    );
  }

  firstUpdated() {
    const e = new CustomEvent('start', {
      composed: true,
      bubbles: true,
      detail: { type: 'start' },
    });
    this.dispatchEvent(e);
  }

  onCardSelect(e) {
    const cardId = e.detail.value;

    this.dispatchEvent(
      new CustomEvent('card-toggle', {
        composed: true,
        bubbles: true,
        detail: {
          cardId,
          selected: e.detail.checked,
        },
      }),
    );
    // this.gameCroupier.setSelectedCard(selectedCard, e.detail.checked);
  }

  onPlay() {
    console.log([...this.player.hand]);
    this.dispatchEvent(
      new CustomEvent('play', {
        composed: true,
        bubbles: true,
        detail: {
          name: 'play',
        },
      }),
    );
  }

  onDiscard() {
    this.dispatchEvent(
      new CustomEvent('discard', {
        composed: true,
        bubbles: true,
        detail: {
          name: 'discard',
        },
      }),
    );
  }

  renderCards() {
    console.log('renderCards', { ...this.player });
    return this.player
      ? html`
          <p>${this.player?.evaluated?.name}</p>
          <div class="played-cards">
            ${repeat(
              this.player.hand,
              card => card.id,
              card => html`
                <custom-card
                  value=${card.id}
                  @cardselected=${this.onCardSelect}
                  card=${card.value}
                  naipe=${card.suit}
                ></custom-card>
              `,
            )}
          </div>
        `
      : null;
  }

  render() {
    return html`
      <custom-sidebar></custom-sidebar>
      <div id="game-table">
        ${this.renderCards()}

        <div>
          <button class="btn-primary" @click=${this.onPlay}>Play</button>
          <button class="btn-ouline" @click=${this.onDiscard}>Discard</button>
        </div>
      </div>
    `;
  }
}

export default ViewGame;
