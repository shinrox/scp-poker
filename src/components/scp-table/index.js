import { PDS } from '@pure-ds/core';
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
      Backspace: this.onDiscard,
      Delete: this.onDiscard,
      Enter: this.onPlay,
      c: this.showSettingsModal,
      d: this.showDeckModal,
      h: this.showHandsModal,
      i: this.showInfoModal,
      j: this.showJokersModal,
      r: this.sortByRank,
      s: this.sortBySuit,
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

  onCardSelected(ev) {
    this.dispatchEvent(
      new CustomEvent('card-toggle', {
        composed: true,
        bubbles: true,
        detail: {
          selected: ev.detail.checked,
          value: ev.target.value,
          id: ev.detail.id,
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

  onKeyUp(ev) {
    const fn = this._shortcuts[ev.key];

    if (fn) {
      fn.call(this, ev);
      ev.stopPropagation();
    }
  }

  sortByRank() {
    this.sortBy('rank');
  }

  sortBySuit() {
    this.sortBy('suit');
  }

  showModal(tab) {
    this.dispatchEvent(
      new CustomEvent('showmodal', {
        composed: true,
        bubbles: true,
        detail: {
          modal: 'help',
          tab,
        },
      }),
    );
  }

  showInfoModal() {
    this.showModal('info');
  }

  showHandsModal() {
    this.showModal('hands');
  }

  showSettingsModal() {
    this.showModal('settings');
  }

  showJokersModal() {
    this.showModal('jokers');
  }

  showDeckModal() {
    this.showModal('deck');
  }

  renderCards(selected = false) {
    return html`
      <div
        class="game-table__hand game-table__hand--${selected
          ? 'selected'
          : 'holding'} ${this.game.phase.toLowerCase()}"
      >
        ${repeat(
          this.table.hand.filter(item => item.selected === selected),
          card => card.id,
          card => html`
            <scp-card
              class="scp-card ${card.dealing ? 'scp-card--dealing' : ''}"
              id=${card.id}
              ?checked=${card.selected}
              value=${card.value}
              card-width="90px"
              ?disabled=${!card.selected &&
              this.table.selectedCards === this.game.maxPlayingHand}
              @cardselected=${this.onCardSelected}
              label=${card.displayValue}
              suit=${card.suit}
            ></scp-card>
          `,
        )}
      </div>
    `;
  }

  renderActions() {
    const hasSelectedCard = this.hasSelectedCard();
    const hasDiscards = this.player?.discardsLeft > 0;
    const hasHands = this.player?.handsLeft > 0;
    const canDiscard = hasDiscards && hasSelectedCard;
    const canPlay = hasHands && hasSelectedCard;

    return html`
      <div class="table-hand__actions">
        <button
          class="btn-primary"
          ?disabled=${!canPlay}
          title="Play selected"
          @click=${this.onPlay}
        >
          Play (&#9166;)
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
          Discard (&#8998;)
        </button>
      </div>
    `;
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
        ${repeat(
          sliced,
          card => card.id,
          (card, idx) =>
            html`<scp-card
              class=${card.last ? 'deck-cover' : ''}
              ?disabled=${!card.last}
              ?placeholder=${!card.last}
              ?icon=${card.last}
              @cardselected=${this.showDeckModal}
              card-width="65px"
              card-x="${idx - half}px"
              card-y="${-(idx - half)}px"
            ></scp-card>`,
        )}
      </div>
      <div class="game-table__deck-cards">${deck.length}/${deckSize}</div>
    `;
  }

  render() {
    return html`
      <div class="game-table__header">
        <h4>HEADER ${window.innerWidth}x${window.innerHeight}</h4>
      </div>

      <div class="game-table__content ${this.game.phase.toLowerCase()}">
        ${this.renderCards(true)}

        <div class="game-table__player">
          ${this.renderCards()}

          <div class="game-table__deck-info">${this.renderDeck()}</div>
        </div>
      </div>

      ${this.renderActions()}
    `;
  }

  async updated() {
    const phases = ['discarding', 'playing', 'dealing'];
    const { phase } = this.game || {};
    if (!phases.includes(phase)) {
      return;
    }

    const deck = this.renderRoot.querySelector(
      '.game-table__deck-container .deck-cover',
    );

    await this.getUpdateComplete(deck);

    const querySelectors = {
      discarding: '.game-table__hand--selected .scp-card',
      playing: '.game-table__hand--selected .scp-card',
      dealing: '.game-table__hand--holding .scp-card--dealing',
    };

    const cards = Array.from(
      this.renderRoot.querySelectorAll(querySelectors[phase]),
    );

    if (phase === 'discarding') {
      cards.reverse();
    }

    for (let idx = 0; idx < cards.length; idx += 1) {
      const card = cards[idx];

      card.classList.remove(...phases);
      card.classList.add(phase);

      card.style.setProperty('--index', idx);
      if (idx === cards.length - 1) {
        card.addEventListener(
          'animationend',
          () => {
            this.dispatchEvent(
              new CustomEvent('gameanimationend', {
                bubbles: true,
                composed: true,
                detail: {
                  phase,
                  action: 'commit',
                },
              }),
            );
          },
          { once: true },
        );
      }
    }
  }

  async getUpdateComplete(child) {
    const result = await super.getUpdateComplete();
    if (child) {
      await child.updateComplete;
    }
    return result;
  }
}

export default ViewGame;
