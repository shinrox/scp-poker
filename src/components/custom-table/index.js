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

  _shortcuts = {};

  constructor() {
    super();
    this.adoptAllConsumers();

    this._shortcuts = {
      p: this.onPlay,
      d: this.onDiscard,
      r: this.sortByRank,
      s: this.sortBySuit,
      Enter: this.onPlay,
    };
  }

  async connectedCallback() {
    super.connectedCallback();

    await PDS.adoptLayers(
      this.shadowRoot,
      ['tokens', 'primitives', 'components', 'utilities'],
      [styles],
    );

    this.onKeyUp = this.onKeyUp.bind(this);
    document.addEventListener('keyup', this.onKeyUp);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener('keyup', this.onKeyUp);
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

  hasSelectedCard() {
    return this.table?.selectedCards > 0;
  }

  onPlay() {
    if (!this.hasSelectedCard()) {
      return;
    }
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
    if (!this.hasSelectedCard()) {
      return;
    }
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

  onKeyUp(e) {
    console.log(e.key);
    const fn = this._shortcuts[e.key];

    if (fn) {
      fn.call(this);
      e.stopPropagation();
    }
  }

  sortByRank() {
    console.log(this);
    this.sortBy('rank');
  }

  sortBySuit() {
    console.log(this);
    this.sortBy('suit');
  }

  renderCards() {
    return this.table
      ? html`
          <p>${this.table.evaluated?.name}</p>
          <div class="table-hand-container">
            <div class="table-hand">
              ${repeat(
                this.table.hand,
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
        `
      : null;
  }

  renderActions() {
    const hasSelectedCard = this.hasSelectedCard();
    const hasDiscards = this.player?.discardsLeft > 0;
    const hasHands = this.player?.handsLeft > 0;
    const canDiscard = hasDiscards && hasSelectedCard;
    const canPlay = hasHands && hasSelectedCard;

    return this.table
      ? html`
          <div class="table-hand__actions">
            <button
              class="btn-primary"
              ?disabled=${!canPlay}
              title="Play selected"
              @click=${this.onPlay}
            >
              Play (P)
            </button>

            <div class="table-hand__sort-by">
              <h6>sort by:</h6>
              <button
                class="btn-outline btn-sm"
                title="Sort by rank"
                @click=${this.sortByRank}
              >
                Rank (R)
              </button>
              <button
                class="btn-outline btn-sm"
                title="Sort by suit"
                @click=${this.sortBySuit}
              >
                Suit (S)
              </button>
            </div>
            <button
              class="btn-ouline"
              ?disabled=${!canDiscard}
              title="Discard selected"
              @click=${this.onDiscard}
            >
              Discard (D)
            </button>
          </div>
        `
      : null;
  }

  renderDeck() {
    const { deck = [], deckSize } = this.croupier || {};
    const sliced = [
      ...deck.slice(0, Math.ceil(deck.length * 0.25)),
      { last: true },
    ];
    const half = Math.floor(sliced.length / 2);

    return html`
      <div class="game-table__deck-container">
        ${sliced.map(
          (card, idx) =>
            html`<custom-card
              key=${idx}
              disabled
              back
              ?icon=${card.last}
              style="transform: translateY(${-(
                idx - half
              )}px) translateX(${idx - half}px)"
            ></custom-card>`,
        )}
      </div>
      <div>${deck.length}/${deckSize}</div>
    `;
  }

  render() {
    return html`
      <div class="game-table__header">
        <h4>HEADER</h4>
      </div>

      <div class="game-table__content">
        ${this.renderCards()} ${this.renderActions()}
      </div>

      <div class="game-table__sidebar">
        <div class="game-table__info">
          <h4>INFO</h4>
        </div>
        <div class="game-table__deck-info">${this.renderDeck()}</div>
      </div>
    `;
  }
}

export default ViewGame;
