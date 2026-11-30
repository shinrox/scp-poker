import { PDS } from '@pure-ds/core';
import { html, nothing } from 'lit';
import { msg } from '@lit/localize';
import { repeat } from 'lit/directives/repeat.js';
import { classMap } from 'lit/directives/class-map.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';

import CoreConsumer from '../core-consumer/index.js';
import { consumerProperties } from '../core-consumer/properties.js';
import {
  animateDeal,
  animateDiscard,
  animatePlay,
  animateEvaluate,
  animateJokers,
  clearGsapStyles,
} from './animations.js';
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
      m: this.showSettingsModal,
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

  // ---------------------------------------------------------------------------
  // Lit lifecycle — drives all GSAP animations after each render
  // ---------------------------------------------------------------------------

  async updated(changedProps) {
    super.updated(changedProps);

    if (!changedProps.has('game')) return;

    const prev = changedProps.get('game');
    const { phase } = this.game || {};

    if (prev?.phase === phase) return;

    const enabled = this.ui?.animationsEnabled !== false;

    if (phase === 'dealing') {
      await this._runDealAnimation(enabled);
    } else if (phase === 'discarding') {
      await this._runDiscardAnimation(enabled);
    } else if (phase === 'playing') {
      await this._runPlayAnimation(enabled);
    } else if (phase === 'evaluating') {
      await this._runEvaluateAnimation(enabled);
    } else if (phase === 'joking') {
      await this._runJokingAnimation(enabled);
    }
  }

  // ---------------------------------------------------------------------------
  // GSAP animation runners
  // ---------------------------------------------------------------------------

  async _runDealAnimation(enabled) {
    const cards = Array.from(
      this.renderRoot.querySelectorAll('.game-table__hand .scp-card--dealing'),
    );

    // Clear any GSAP inline styles from the previous hand before dealing
    const allCards = Array.from(
      this.renderRoot.querySelectorAll('.game-table__hand .scp-card'),
    );
    clearGsapStyles(allCards);

    await animateDeal(cards, enabled);
    this.commitPhase();
  }

  async _runDiscardAnimation(enabled) {
    // Reversed: last-selected card flies off first
    const cards = Array.from(
      this.renderRoot.querySelectorAll('.game-table__hand .scp-card.selected'),
    ).reverse();

    if (cards.length === 0) {
      this.commitPhase();
      return;
    }

    await animateDiscard(cards, enabled);
    this.commitPhase();
  }

  async _runPlayAnimation(enabled) {
    const cards = Array.from(
      this.renderRoot.querySelectorAll('.game-table__hand .scp-card.selected'),
    );

    if (cards.length === 0) {
      this.commitPhase();
      return;
    }

    const layout = this._computePlayLayout(cards);
    await animatePlay(cards, layout, enabled);
    this.commitPhase();
  }

  async _runEvaluateAnimation(enabled) {
    const cards = Array.from(
      this.renderRoot.querySelectorAll('.game-table__hand .scp-card.scoring'),
    );

    if (cards.length === 0) {
      this.commitPhase();
      return;
    }

    await animateEvaluate(cards, enabled);
    // Cards stay elevated — clearGsapStyles is called at the start of next deal
    this.commitPhase();
  }

  async _runJokingAnimation(enabled) {
    const jokers = Array.from(
      this.renderRoot.querySelectorAll('.game-table__jokers .joker__item.scoring'),
    );

    if (jokers.length === 0) {
      this.commitPhase();
      return;
    }

    await animateJokers(jokers, enabled);
    this.commitPhase();
  }

  /**
   * Computes the GSAP {moveX, moveY} for each selected card to fly toward
   * the centre of the joker row.
   */
  _computePlayLayout(cardElements) {
    const container = this.renderRoot.querySelector('.game-table__hand');
    const jokersRow = this.renderRoot.querySelector('.game-table__jokers');
    if (!container || !jokersRow) return {};

    const containerRect = container.getBoundingClientRect();
    const jokersRect    = jokersRow.getBoundingClientRect();
    const screenCenter  = containerRect.left + containerRect.width / 2;
    const count         = cardElements.length;
    const cardWidth     = cardElements[0]?.getBoundingClientRect().width || 90;
    const totalWidth    = count * cardWidth;
    let leftSpace       = Math.max(0, totalWidth - containerRect.width);
    const centerOffset  = screenCenter - (totalWidth - leftSpace) / 2;
    leftSpace          /= count || 1;

    const layout = {};
    cardElements.forEach((el, idx) => {
      const id       = el.getAttribute('id');
      const cardRect = el.getBoundingClientRect();
      const topOffset = (containerRect.bottom - jokersRect.bottom) / 2;
      const offsetX  = centerOffset + idx * (cardRect.width - leftSpace);
      layout[id] = {
        moveX: offsetX - cardRect.left,
        moveY: -(topOffset - cardRect.height / 2),
      };
    });

    return layout;
  }

  // ---------------------------------------------------------------------------
  // Event dispatchers
  // ---------------------------------------------------------------------------

  commitPhase() {
    this.dispatchEvent(
      new CustomEvent('commitphase', { bubbles: true, composed: true }),
    );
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
    if (!this.hasSelectedCard()) return;
    this.dispatchEvent(
      new CustomEvent('play', { composed: true, bubbles: true, detail: { name: 'play' } }),
    );
  }

  onDiscard() {
    if (!this.hasSelectedCard()) return;
    this.dispatchEvent(
      new CustomEvent('discard', { composed: true, bubbles: true, detail: { name: 'discard' } }),
    );
  }

  sortBy(sortBy) {
    this.dispatchEvent(
      new CustomEvent('handsortby', { composed: true, bubbles: true, detail: { sortBy } }),
    );
  }

  onKeyUp(ev) {
    const fn = this._shortcuts[ev.key];
    if (fn) {
      fn.call(this, ev);
      ev.stopPropagation();
      return;
    }

    // Numeric keys 1-9 → select card at that index; 0 → last card
    if (/^[0-9]$/.test(ev.key) && this.game?.phase === 'holding') {
      const hand = this.table?.hand;
      if (!hand?.length) return;
      const idx = ev.key === '0' ? hand.length - 1 : Number(ev.key) - 1;
      const card = hand[idx];
      if (!card) return;
      // Only toggle if not at max selected (unless deselecting)
      const atMax = this.table.selectedCards >= this.game.maxPlayingHand;
      if (atMax && !card.selected) return;
      this.dispatchEvent(
        new CustomEvent('card-toggle', {
          composed: true,
          bubbles: true,
          detail: { selected: !card.selected, value: card.value, id: card.id },
        }),
      );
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
      new CustomEvent('showmodal', { composed: true, bubbles: true, detail: { modal: 'help', tab } }),
    );
  }

  quitGame(ev) {
    ev.stopPropagation();
    ev.preventDefault();
    this.dispatchEvent(
      new CustomEvent('quitgame', { composed: true, bubbles: true, detail: {} }),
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
    const uuid    = ev.currentTarget.getAttribute('data-uuid');
    const popover = this.renderRoot.querySelector('#joker-info');

    if (this.jokerInfo?.uuid === uuid) {
      popover.hidePopover();
      this.jokerInfo = null;
      return;
    }

    popover.hidePopover();
    this.jokerInfo = this.player.jokers.find(item => item.uuid === uuid);

    const anchorName = `--joker-${uuid.replaceAll('-', '')}`;
    popover.style.positionAnchor = anchorName;

    popover.showPopover();
  }

  handleJokerInfoToggle() {
    const popover = this.renderRoot.querySelector('#joker-info');
    if (!popover.matches(':popover-open')) {
      this.jokerInfo = null;
    }
  }

  sellItem(type, uuid) {
    this.dispatchEvent(
      new CustomEvent('sell', { bubbles: true, composed: true, detail: { uuid, type } }),
    );
  }

  sellJoker(ev) {
    const uuid    = ev.currentTarget.getAttribute('data-uuid');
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

  // ---------------------------------------------------------------------------
  // Render helpers
  // ---------------------------------------------------------------------------

  getJokerInfo() {
    if (!this.jokerInfo) return nothing;

    return html`
      <h4>${this.jokerInfo.name}</h4>
      <div>${unsafeHTML(this.jokerInfo.description)}</div>
      <div class="flex justify-center items-center align-center gap-sm joker__item-footer">
        ${this.jokerInfo.powerUps.map(
          powerUp => html`
            <div class="joker__item-bonus">
              <scp-power-up type=${powerUp.type} value="${powerUp.value}"></scp-power-up>
            </div>
          `,
        )}
        <button data-uuid=${this.jokerInfo.uuid} class="btn-primary btn-sm" @click=${this.sellJoker}>
          ${msg('SELL')}
          <scp-icon sprite="${import.meta.env.BASE_URL}icons/scp-icons.svg" icon="coin-vertical" size="xs"></scp-icon>
          ${this.jokerInfo.price}
        </button>
      </div>
    `;
  }

  renderJokers() {
    if (this.player.jokers.length === 0) {
      return html`<div class="joker__placeholder flex items-center">
        <scp-icon sprite="${import.meta.env.BASE_URL}icons/scp-icons.svg" icon="jester-hat" size="3em"></scp-icon>
      </div>`;
    }

    const { phase } = this.game;
    const isJoking  = phase === 'joking';

    return repeat(
      this.player.jokers,
      joker => joker.uuid,
      joker => {
        const isScoring = isJoking && joker.scoring;
        const classes   = { scoring: isScoring };

        return html`
          <div class="joker__item ${classMap(classes)}">
            <button
              data-uuid=${joker.uuid}
              class="btn-secondary"
              style="anchor-name: --joker-${joker.uuid.replaceAll('-', '')}"
              @click=${this.showJokerInfo}
              title="${joker.name}"
            >
              <scp-icon
                sprite="${import.meta.env.BASE_URL}icons/scp-icons.svg"
                icon=${joker.icon}
                rotate=${joker.iconRotate}
                class=${joker.iconColor}
                size="2.3em"
              ></scp-icon>
            </button>
            <div class="joker__score surface-overlay">
              ${joker.scores?.map(
                score => html`
                  <div class="joker__item-bonus">
                    <scp-power-up type=${score.type} value="${score.value}"></scp-power-up>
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
        class="game-table__hand game-table__hand--holding ${phase}"
        @cardselected=${this.onCardSelected}
      >
        ${repeat(
          this.table.hand,
          card => card.id,
          card => {
            const classes = {
              selected:          card.selected,
              'scp-card--dealing': card.dealing,
              scoring:           card.scoring,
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
                phase=${phase}
                ?disabled=${!card.selected && this.table.selectedCards === this.game.maxPlayingHand}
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
    const hasDiscards     = this.player?.discardsLeft > 0;
    const hasHands        = this.player?.handsLeft > 0;
    const canDiscard      = hasDiscards && hasSelectedCard;
    const canPlay         = hasHands && hasSelectedCard;

    const isWorking = ['playing','discarding','evaluating','joking','scoring'].includes(this.game.phase);
    const working   = isWorking ? 'btn-working' : '';

    return html`
      <div class="table-hand__actions">
        <button
          class="btn-outline icon-only btn-sm"
          ?disabled=${!canDiscard || isWorking}
          title=${msg('Discard selected')}
          @click=${this.onDiscard}
        >
          <scp-icon class="icon-danger" sprite="${import.meta.env.BASE_URL}icons/scp-icons.svg" icon="trash-simple"></scp-icon>
        </button>

        <button
          class="btn-primary icon-only btn-sm ${working}"
          ?disabled=${!canPlay || isWorking}
          title=${msg('Play selected')}
          @click=${this.onPlay}
        >
          <scp-icon sprite="${import.meta.env.BASE_URL}icons/scp-icons.svg" icon="play"></scp-icon>
        </button>

        <nav data-dropdown="" class="align-right" data-mode="up">
          <button class="btn-outline btn-sm icon-only" title=${msg('Sort hand')}>
            <scp-icon sprite="${import.meta.env.BASE_URL}icons/scp-icons.svg" icon="arrows-down-up" size="sm"></scp-icon>
          </button>
          <menu>
            <li>
              <a href="#" @click=${this.sortByRank}>
                <scp-icon icon="number-square-two" sprite="${import.meta.env.BASE_URL}icons/scp-icons.svg" size="sm"></scp-icon>
                ${msg('Rank (R)')}
              </a>
            </li>
            <li>
              <a href="#" @click=${this.sortBySuit}>
                <scp-icon icon="spade" sprite="${import.meta.env.BASE_URL}icons/scp-icons.svg" size="sm"></scp-icon>
                ${msg('Suit (S)')}
              </a>
            </li>
          </menu>
        </nav>

        <nav data-dropdown="" class="align-right" data-mode="up">
          <button class="btn-outline icon-only btn-sm" title=${msg('More options')}>
            <scp-icon sprite="${import.meta.env.BASE_URL}icons/scp-icons.svg" icon="dots-three-outline-vertical" size="sm"></scp-icon>
          </button>
          <menu>
            <li>
              <a href="#" @click=${this.showInfoModal}>
                <scp-icon sprite="${import.meta.env.BASE_URL}icons/scp-icons.svg" icon="info" size="sm"></scp-icon>
                ${msg('Info (I)')}
              </a>
            </li>
            <li>
              <a href="#" @click=${this.quitGame}>
                <scp-icon sprite="${import.meta.env.BASE_URL}icons/scp-icons.svg" icon="x-circle" size="sm"></scp-icon>
                ${msg('Quit (Q)')}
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
    const currSize    = deck.length;
    const sliced      = deck.slice(0, Math.ceil(currSize * 0.2));
    const count       = sliced.length;
    const half        = Math.floor(count / 2);
    const coverOffset = count - half;

    return html`
      <div class="game-table__deck-container">
        ${repeat(
          sliced,
          card => card.id,
          (_, idx) => {
            const offset = idx - half;
            return html`<scp-card
              disabled placeholder suit="back"
              id="deck-${idx}" value="back"
              card-x="${offset}px" card-y="-${offset}px"
            ></scp-card>`;
          },
        )}
        <scp-card
          class="deck-cover" suit="back" id="deck" value="cover" icon
          @cardselected=${this.showDeckModal}
          card-x="${coverOffset}px" card-y="-${coverOffset}px"
        ></scp-card>
      </div>
      <div class="game-table__deck-cards">${currSize}/${deckSize}</div>
    `;
  }

  render() {
    const tipClass = this.table.selectedCards ? 'hide' : 'show';

    return html`
      <main class="game-table__content surface-elevated ${this.game.phase.toLowerCase()}">
        <div class="game-table__header">
          <div class="game-table__jokers surface-subtle">
            ${this.renderJokers()}
          </div>
          <span>${this.player.jokers.length || 0}/${this.game.maxPlayerJokers}</span>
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
          <div class="none-selected ${tipClass}"><span>${msg('select cards')}</span></div>
          ${this.renderCards()}
          <span>${this.table.hand?.length}/${this.game.maxHandSize}</span>
        </div>
      </main>
      ${this.renderActions()}
    `;
  }
}

export default ViewGame;
customElements.define('scp-table', ViewGame);
