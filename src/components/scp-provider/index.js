import { PureSPA } from 'pure-web/spa';
import { html, css } from 'lit';
import { ContextProvider } from '@lit/context';

import GameStore from '../../core/GameStore.js';
import { config } from '../../views/config.js';

import {
  gameContext,
  playerContext,
  tableContext,
  croupierContext,
  scoreContext,
  uiContext,
} from '../../core/context.js';

class SCPProvider extends PureSPA {
  static styles = css`
    :host {
      display: grid;
      align-self: center;
      justify-self: center;

      .loading-container {
        display: grid;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 100%;
        background-color: black;
      }
    }
  `;

  static get config() {
    return config;
  }

  static get properties() {
    return {
      store: { type: Object, attribute: false },
      _gameProvider: { state: true },
      _playerProvider: { state: true },
      _tableProvider: { state: true },
      _croupierProvider: { state: true },
      _uiProvider: { state: true },
    };
  }

  constructor() {
    super();
    this.store = new GameStore(this);
    this._gameProvider = new ContextProvider(this, {
      context: gameContext,
      initialValue: this.store.game,
    });

    this._playerProvider = new ContextProvider(this, {
      context: playerContext,
      initialValue: this.store.player,
    });

    this._tableProvider = new ContextProvider(this, {
      context: tableContext,
      initialValue: this.store.table,
    });

    this._croupierProvider = new ContextProvider(this, {
      context: croupierContext,
      initialValue: this.store.croupier,
    });

    this._scoreProvider = new ContextProvider(this, {
      context: scoreContext,
      initialValue: this.store.score,
    });

    this._uiProvider = new ContextProvider(this, {
      context: uiContext,
      initialValue: this.store.ui,
    });

    this.store.subscribe(storeState => {
      Object.assign(this.store.game, storeState.game);
      Object.assign(this.store.player, storeState.player);
      Object.assign(this.store.table, storeState.table);
      Object.assign(this.store.croupier, storeState.croupier);
      Object.assign(this.store.score, storeState.score);
      Object.assign(this.store.ui, storeState.ui);

      this._gameProvider.setValue({ ...this.store.game });
      this._playerProvider.setValue({ ...this.store.player });
      this._tableProvider.setValue({ ...this.store.table });
      this._croupierProvider.setValue({ ...this.store.croupier });
      this._scoreProvider.setValue({ ...this.store.score });
      this._uiProvider.setValue({ ...this.store.ui });

      this.requestUpdate();
    });

    setTimeout(() => this.store.loadFromLocalStorage(), 0);

    this.store.subscribe(() => {
      this.store.saveToLocalStorage();
    });
  }

  connectedCallback() {
    super.connectedCallback();
    console.log('Hero PokerGame connected');

    this.addEventListener('start', this.handleStart);
    this.addEventListener('card-toggle', this.handleCardToggle);
    this.addEventListener('reset', this.handleReset);
    this.addEventListener('play', this.playCards);
    this.addEventListener('discard', this.handleDiscard);
    this.addEventListener('handsortby', this.handleSortBy);
    this.addEventListener('showmodal', this.showModal);
    this.addEventListener('gameanimationend', this.onAnimationEnd);
    this.addEventListener('quitgame', this.quitGame);
    this.addEventListener('sell', this.onSell);
    this.addEventListener('buy', this.onBuy);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('start', this.handleStart);
    this.removeEventListener('card-toggle', this.handleCardToggle);
    this.removeEventListener('reset', this.handleReset);
    this.removeEventListener('play', this.playCards);
    this.removeEventListener('discard', this.handleDiscard);
    this.removeEventListener('handsortby', this.handleSortBy);
    this.removeEventListener('showmodal', this.showModal);
    this.removeEventListener('gameanimationend', this.onAnimationEnd);
    this.removeEventListener('quitgame', this.quitGame);
    this.removeEventListener('sell', this.onSell);
    this.removeEventListener('buy', this.onBuy);
  }

  onAnimationEnd(ev) {
    console.log('animation end', ev, this);
    return this.store.commit(ev);
  }

  handleStart() {
    console.log('Hero handle start');
    this.store.startGame();
  }

  playCards() {
    console.log('Hero play cards');
    this.store.playCards();
  }

  handleDiscard() {
    console.log('Hero handleDiscard');
    this.store.discardCards();
  }

  handleCardToggle(ev) {
    console.log('Hero handle card toggle event:', ev.detail);
    this.store.toggleHoldCard(ev.detail);
  }

  handleSortBy(ev) {
    console.log('Hero handle card sort by:', ev.detail);
    this.store.handleSortBy(ev.detail);
  }

  handleReset() {
    console.log('Hero handle reset event');
    this.store.resetGame();
  }

  showModal(ev) {
    console.log('Hero handle reset event');
    this.store.showModal(ev.detail);

    const querySelectors = {
      help: '#game-help',
      'next-round': '#game-next-round',
    };

    const modal = this.querySelector(querySelectors[ev.detail.modal]);

    if (modal) {
      modal.showModal();
    }
  }

  startNextRound() {
    this.store.startNextRound();
    this.querySelector('#game-next-round').closeModal();
  }

  // eslint-disable-next-line class-methods-use-this
  loadingPage() {
    return html` <div class="loading-container">LOADING...</div>`;
  }

  quitGame() {
    window.history.pushState({}, '', '/');
    return this;
  }

  onBuy(ev) {
    console.log(ev);
    this.store.handleBuy(ev);
  }

  onSell(ev) {
    this.store.handleSell(ev);
  }

  render() {
    return html`
      ${super.render()}
      <scp-help id="game-help"></scp-help>
      <scp-next-round
        id="game-next-round"
        @nextround=${this.startNextRound}
        @quitgame=${this.quitGame}
      ></scp-next-round>
    `;
  }
}

export default SCPProvider;
