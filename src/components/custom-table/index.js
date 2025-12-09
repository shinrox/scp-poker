import { PDS } from 'pure-ds';
import { html } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import CoreConsumer from '../core-consumer/index.js';
import { consumerProperties } from '../core-consumer/properties.js';

import { styles } from './styles.js';

export class ViewGame extends CoreConsumer {
  static properties = {
    ...consumerProperties,
  };

  constructor() {
    super();
    this.adoptAllConsumers();
  }

  async connectedCallback() {
    super.connectedCallback();

    await PDS.adoptLayers(
      this.shadowRoot,
      ['tokens', 'primitives', 'components', 'utilities'],
      [styles],
    );
  }

  onCardSelected(e) {
    this.dispatchEvent(
      new CustomEvent('card-toggle', {
        composed: true,
        bubbles: true,
        detail: {
          selected: e.detail.checked,
          value: e.target.value,
          id: e.detail.id,
        },
      }),
    );
  }

  onPlay() {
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

  sortBy(sortBy) {
    this.dispatchEvent(
      new CustomEvent('handsortby', {
        composed: true,
        bubbles: true,
        detail: {
          sortBy,
        },
      }),
    );
  }

  sortByRank() {
    this.sortBy('rank');
  }

  sortBySuit() {
    this.sortBy('suit');
  }

  renderCards() {
    return this.player
      ? html`
          <p>${this.player.evaluated?.name}</p>
          <div class="player">
            <div class="player-hand">
              ${repeat(
                this.player.hand,
                card => card.id,
                card => html`
                  <custom-card
                    id=${card.id}
                    value=${card.value}
                    @cardselected=${this.onCardSelected}
                    label=${card.displayValue}
                    suit=${card.suit}
                  ></custom-card>
                `,
              )}
            </div>
          </div>
          <div class="player-hand__actions">
            <button class="btn-primary" @click=${this.onPlay}>Play</button>

            <div class="player-hand__sort-by">
              <h6>sort by:</h6>
              <button class="btn-outline btn-sm" @click=${this.sortByRank}>
                Rank
              </button>
              <button class="btn-outline btn-sm" @click=${this.sortBySuit}>
                Suit
              </button>
            </div>
            <button class="btn-ouline" @click=${this.onDiscard}>Discard</button>
          </div>
        `
      : null;
  }

  render() {
    return html`
      <div class="game-table__header">HEADER</div>

      <div class="game-table__content">${this.renderCards()}</div>

      <div class="game-table__sidebar">
        <div class="game-table__info">INFO</div>
      </div>
    `;
  }
}

export default ViewGame;
