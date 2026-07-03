import { PDS } from '@pure-ds/core';
import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { classMap } from 'lit/directives/class-map.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import CoreConsumer from '../core-consumer/index.js';
import { consumerProperties } from '../core-consumer/properties.js';

import { styles } from './styles.js';

export class ViewGame extends CoreConsumer {
  static properties = {
    ...consumerProperties,
    jokerInfo: { type: Object, state: true },
  };

  _shortcuts = {};

  constructor() {
    super();
    this.adoptAllConsumers();
    this.jokerInfo = null;

    this._shortcuts = {
      q: this.quitGame,
      t: this.toggleTheme,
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

  sortByRank(ev) {
    ev.preventDefault();
    ev.stopPropagation();
    this.sortBy('rank');
  }

  sortBySuit(ev) {
    ev.preventDefault();
    ev.stopPropagation();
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

  quitGame(ev) {
    ev.stopPropagation();
    ev.preventDefault();
    this.dispatchEvent(
      new CustomEvent('quitgame', {
        composed: true,
        bubbles: true,
        detail: {},
      }),
    );
  }

  async toggleTheme() {
    await PDS.setTheme(PDS.theme !== 'dark' ? 'dark' : 'light');
    return this;
  }

  showInfoModal(ev) {
    ev.preventDefault();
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

  showJokerInfo(ev) {
    const uuid = ev.currentTarget.getAttribute('data-uuid');
    const popover = this.renderRoot.querySelector('#joker-info');

    if (this.jokerInfo?.uuid === uuid) {
      popover.hidePopover({ source: ev.currentTarget });
      this.jokerInfo = null;
      return;
    }

    popover.hidePopover({ source: ev.currentTarget });

    this.jokerInfo = this.player.jokers.find(item => item.uuid === uuid);
    popover.showPopover({ source: ev.currentTarget });
  }

  handleJokerInfoToggle() {
    const popover = this.renderRoot.querySelector('#joker-info');

    if (!popover.matches(':popover-open')) {
      this.jokerInfo = null;
    }
  }

  sellItem(type, uuid) {
    this.dispatchEvent(
      new CustomEvent('sell', {
        bubbles: true,
        composed: true,
        detail: {
          uuid,
          type,
        },
      }),
    );
  }

  sellJoker(ev) {
    const uuid = ev.currentTarget.getAttribute('data-uuid');
    const popover = this.renderRoot.querySelector('#joker-info');

    popover.addEventListener(
      'animationend',
      () => {
        popover.hidePopover();
        popover.classList.remove('selling');
        this.sellItem('jokers', uuid);
      },
      { once: true },
    );

    popover.classList.add('selling');
  }

  getJokerInfo() {
    if (!this.jokerInfo) {
      return nothing;
    }

    return html`
      <h4>${this.jokerInfo.name}</h4>
      <div>${unsafeHTML(this.jokerInfo.description)}</div>
      <div
        class="flex justify-center items-center align-center gap-sm joker__item-footer"
      >
        ${this.jokerInfo.powerUps.map(
          powerUp => html`
            <div class="joker__item-bonus">
              <scp-power-up
                type=${powerUp.type}
                value="${powerUp.value}"
              ></scp-power-up>
            </div>
          `,
        )}

        <button
          data-uuid=${this.jokerInfo.uuid}
          class="btn-primary btn-sm"
          @click=${this.sellJoker}
        >
          SELL
          <pds-icon
            sprite="/public/icons/scp-icons.svg"
            icon="coin-vertical"
            size="xs"
          ></pds-icon>
          ${this.jokerInfo.price}
        </button>
      </div>
    `;
  }

  renderJokers() {
    if (this.player.jokers.length === 0) {
      return html`<div class="joker__placeholder flex items-center">
        <pds-icon
          sprite="/public/icons/scp-icons.svg"
          icon="jester-hat"
          size="3em"
        ></pds-icon>
      </div>`;
    }

    const { phase } = this.game;

    return repeat(
      this.player.jokers,
      joker => joker.uuid,
      joker => {
        const classes = {
          scoring: phase === 'joking' && joker.scoring,
        };

        return html`
          <div class="joker__item ${classMap(classes)}">
            <button
              data-uuid=${joker.uuid}
              class="btn-secondary "
              @click=${this.showJokerInfo}
              title="${joker.name}"
            >
              <pds-icon
                sprite="/public/icons/scp-icons.svg"
                icon=${joker.icon}
                rotate=${joker.iconRotate}
                class=${joker.iconColor}
                size="2.3em"
              ></pds-icon>
            </button>

            <div class="joker__score surface-overlay">
              ${joker.scores?.map(
                score => html`
                  <div class="joker__item-bonus">
                    <scp-power-up
                      type=${score.type}
                      value="${score.value}"
                    ></scp-power-up>
                  </div>
                `,
              )}
            </div>
          </div>
        `;
      },
    );
  }

  renderCards() {
    const { phase } = this.game;
    return html`
      <div
        class="game-table__hand game-table__hand--holding ${this.game.phase}"
        @cardselected=${this.onCardSelected}
      >
        ${repeat(
          this.table.hand,
          card => card.id,
          card => {
            const classes = {
              selected: card.selected,
              'scp-card--dealing': card.dealing,
              scoring: card.scoring,
            };

            return html`
              <scp-card
                class="scp-card ${classMap(classes)}"
                id=${card.id}
                ?checked=${card.selected}
                value=${card.value}
                card-width="90px"
                chips=${card.chips}
                ?scoring=${card.scoring && phase === 'evaluating'}
                lvl=${card.lvl}
                phase=${this.game.phase}
                ?disabled=${!card.selected &&
                this.table.selectedCards === this.game.maxPlayingHand}
                label=${card.displayValue}
                suit=${card.suit}
              ></scp-card>
            `;
          },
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

    const isWorking = [
      'playing',
      'discarding',
      'evaluating',
      'joking',
      'scoring',
    ].includes(this.game.phase);
    const working = isWorking ? 'btn-working' : '';

    return html`
      <div class="table-hand__actions">
        <button
          class="btn-outline icon-only btn-sm"
          ?disabled=${!canDiscard || isWorking}
          title="Discard selected"
          @click=${this.onDiscard}
        >
          <pds-icon
            class="icon-danger"
            sprite="/public/icons/scp-icons.svg"
            icon="trash-simple"
          ></pds-icon>
        </button>

        <button
          class="btn-primary icon-only btn-sm ${working}"
          ?disabled=${!canPlay || isWorking}
          title="Play selected"
          @click=${this.onPlay}
        >
          <pds-icon sprite="/public/icons/scp-icons.svg" icon="play"></pds-icon>
        </button>

        <nav data-dropdown="" class="align-right" data-mode="up">
          <button class="btn-outline btn-sm icon-only" title="Sort hand">
            <pds-icon
              sprite="/public/icons/scp-icons.svg"
              icon="arrows-down-up"
              size="sm"
            ></pds-icon>
          </button>
          <menu>
            <li>
              <a href="#" @click=${this.sortByRank}>
                <pds-icon
                  icon="number-square-two"
                  sprite="/public/icons/scp-icons.svg"
                  size="sm"
                >
                </pds-icon>
                Rank (R)
              </a>
            </li>
            <li>
              <a href="#" @click=${this.sortBySuit}>
                <pds-icon
                  icon="spade"
                  sprite="/public/icons/scp-icons.svg"
                  size="sm"
                ></pds-icon>
                Suit (S)
              </a>
            </li>
          </menu>
        </nav>

        <nav data-dropdown="" class="align-right" data-mode="up">
          <button class="btn-outline icon-only btn-sm" title="More options">
            <pds-icon
              sprite="/public/icons/scp-icons.svg"
              icon="dots-three-outline-vertical"
              size="sm"
            ></pds-icon>
          </button>
          <menu>
            <li>
              <a href="#" @click=${this.showInfoModal}>
                <pds-icon
                  sprite="/public/icons/scp-icons.svg"
                  icon="info"
                  size="sm"
                >
                </pds-icon>
                Info (I)
              </a>
            </li>
            <li>
              <a href="#" @click=${this.quitGame}>
                <pds-icon
                  sprite="/public/icons/scp-icons.svg"
                  icon="x-circle"
                  size="sm"
                >
                </pds-icon>
                Quit (Q)
              </a>
            </li>
          </menu>
        </nav>

        <div class="game-table__deck-info">${this.renderDeck()}</div>
      </div>
    `;
  }

  renderDeck() {
    const { deck = [], deckSize } = this.croupier || {};
    const currSize = deck.length;
    const sliced = deck.slice(0, Math.ceil(currSize * 0.2));
    const count = sliced.length;
    const half = Math.floor(count / 2);
    const coverOffset = count - half;

    return html`
      <div class="game-table__deck-container">
        ${repeat(
          sliced,
          card => card.id,
          (_, idx) => {
            const offset = idx - half;

            return html`<scp-card
              disabled
              placeholder
              suit="back"
              id="deck-${idx}"
              value="back"
              card-x="${offset}px"
              card-y="-${offset}px"
            ></scp-card>`;
          },
        )}

        <scp-card
          class="deck-cover"
          suit="back"
          id="deck"
          value="cover"
          icon
          @cardselected=${this.showDeckModal}
          card-x="${coverOffset}px"
          card-y="-${coverOffset}px"
        ></scp-card>
      </div>
      <div class="game-table__deck-cards">${currSize}/${deckSize}</div>
    `;
  }

  render() {
    const tipClass = this.table.selectedCards ? 'hide' : 'show';

    return html`
      <main
        class="game-table__content surface-elevated ${this.game.phase.toLowerCase()}"
      >
        <div class="game-table__header ">
          <div class="game-table__jokers surface-subtle">
            ${this.renderJokers()}
          </div>
          <span>
            ${this.player.jokers.length || 0}/${this.game.maxPlayerJokers}
          </span>
          <div
            id="joker-info"
            class="card"
            popover
            @animationend=${this.handleJokerInfoToggle}
            @toggle=${this.handleJokerInfoToggle}
            ?hidden=${!this.jokerInfo}
          >
            ${this.getJokerInfo()}
          </div>
        </div>

        <div class="game-table__hand-area">
          <div class="none-selected ${tipClass}"><span>select cards</span></div>
          ${this.renderCards()}
          <span>${this.table.hand?.length}/${this.game.maxHandSize}</span>
        </div>
      </main>
      ${this.renderActions()}
    `;
  }

  commitPhase() {
    this.dispatchEvent(
      new CustomEvent('commitphase', {
        bubbles: true,
        composed: true,
      }),
    );
  }

  /**
   * Fires commitPhase after a delay, guarded by a `committed` flag so it can
   * safely be called from both an animationend listener and a fallback timer
   * without double-firing.
   *
   * @param {(commit: () => void) => void} [setup] - optional callback to attach
   *   the animationend listener to one or more elements.
   *   If omitted, commitPhase fires after `delay` ms with no animation wait.
   * @param {number} delay - ms to wait before the fallback fires (default 800)
   */
  _scheduleCommit(setup, delay = 800) {
    let committed = false;

    const commit = () => {
      if (committed) return;
      committed = true;
      setTimeout(() => this.commitPhase(), 0);
    };

    if (typeof setup === 'function') {
      setup(commit);
    }

    // Fallback — fires even if the animation never fires (reduced-motion,
    // hidden element, CSS disabled, etc.)
    setTimeout(commit, delay);
  }

  async _handleJokerAnimations() {
    const { phase } = this.game || {};
    if (phase !== 'joking') return;

    const deck = this.renderRoot.querySelector(
      '.game-table__deck-container .deck-cover',
    );
    await this.getUpdateComplete(deck);

    const jokers = Array.from(
      this.renderRoot.querySelectorAll(
        '.game-table__jokers .joker__item.scoring',
      ),
    );

    const count = jokers.length;

    if (count === 0) {
      // No scoring jokers — still need to advance the phase
      this._scheduleCommit(null, 0);
      return;
    }

    // Animations disabled — skip visual step, commit immediately
    if (!this.ui?.animationsEnabled) {
      jokers.forEach(j => j.classList.add('joking'));
      this._scheduleCommit(null, 0);
      return;
    }

    this._scheduleCommit(commit => {
      for (let idx = 0; idx < count; idx += 1) {
        const joker = jokers[idx];
        joker.classList.remove('joking');
        joker.style.setProperty('--index', idx);
        joker.classList.add('joking');

        if (idx === count - 1) {
          joker.addEventListener('animationend', commit, { once: true });
        }
      }
    }, count * 400 + 600);
  }

  async updated() {
    const animatedPhases = new Set(['discarding', 'playing', 'dealing', 'evaluating']);
    const { phase } = this.game || {};

    const deck = this.renderRoot.querySelector(
      '.game-table__deck-container .deck-cover',
    );
    await this.getUpdateComplete(deck);

    if (!animatedPhases.has(phase)) {
      this._handleJokerAnimations();
      return;
    }

    const querySelectors = {
      discarding: '.game-table__hand--holding .scp-card.selected',
      playing: '.game-table__hand--holding .scp-card.selected',
      evaluating: '.game-table__hand--holding .scp-card.scoring',
      dealing: '.game-table__hand--holding .scp-card--dealing',
    };

    const cards = Array.from(
      this.renderRoot.querySelectorAll(querySelectors[phase]),
    );

    if (cards.length <= 0) return;

    if (phase === 'discarding') cards.reverse();

    // Animations disabled — add phase class but commit without waiting
    if (!this.ui?.animationsEnabled) {
      cards.forEach((card, idx) => {
        card.classList.remove(...animatedPhases);
        card.style.setProperty('--index', idx);
        card.classList.add(phase);
      });

      if (phase === 'playing') {
        cards.forEach(el => el.classList.add('played'));
      }

      this._scheduleCommit(null, 0);
      return;
    }

    // Compute layout values needed for the 'playing' animation
    const containerRect = this.renderRoot
      .querySelector('.game-table__hand')
      .getBoundingClientRect();
    const screenCenter = containerRect.left + containerRect.width / 2;

    const jokersRect = this.renderRoot
      .querySelector('.game-table__jokers')
      .getBoundingClientRect();

    const [first] = cards;
    const firstCardRect = first.getBoundingClientRect();
    const totalCardsWidth = cards.length * firstCardRect.width;

    let leftSpace = Math.max(0, totalCardsWidth - containerRect.width);
    const centerOffset = screenCenter - (totalCardsWidth - leftSpace) / 2;
    leftSpace /= cards.length;

    // Fallback delay: last-card animation duration + generous buffer
    const fallbackMs = cards.length * 200 + 600;

    this._scheduleCommit(commit => {
      for (let idx = 0; idx < cards.length; idx += 1) {
        const card = cards[idx];

        if (phase === 'playing') {
          const topOffset = (containerRect.bottom - jokersRect.bottom) / 2;
          const cardRect = card.getBoundingClientRect();
          const offsetX = centerOffset + idx * (cardRect.width - leftSpace);
          const xDistance = offsetX - cardRect.left;
          const height = cardRect.height / 2;

          card.style.setProperty('--move-x', `${xDistance}px`);
          card.style.setProperty('--move-y', `${-(topOffset - height)}px`);
        }

        card.classList.remove(...animatedPhases);
        card.style.setProperty('--index', idx);
        card.classList.add(phase);

        if (idx === cards.length - 1) {
          card.addEventListener(
            'animationend',
            () => {
              if (phase === 'playing') {
                cards.forEach(el => el.classList.add('played'));
              }
              // Small visual pause before advancing — keeps feel of original
              setTimeout(commit, 200);
            },
            { once: true },
          );
        }
      }
    }, fallbackMs);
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
