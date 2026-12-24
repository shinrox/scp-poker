import { PureSPA } from 'pure-web/spa';
import { html, css } from 'lit';
import { ContextProvider } from '@lit/context';
import { setLocale } from '../../core/locale.js';
import GameStore from '../../core/GameStore.js';
import { config } from '../../views/config.js';
import { BASE_URL } from '../../core/utils/paths.js';
import { checkConsent } from '../../core/tracking/index.js';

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
      _scoreProvider: { state: true },
      _uiProvider: { state: true },
    };
  }

  constructor() {
    super();
    this._internals = this.attachInternals();
    this._internals.role = 'main';

    // Store no longer receives a provider reference — circular dependency removed.
    this.store = new GameStore();

    const initialStore = this.store.getClonedStore();

    this._gameProvider = new ContextProvider(this, {
      context: gameContext,
      initialValue: initialStore.game,
    });

    this._playerProvider = new ContextProvider(this, {
      context: playerContext,
      initialValue: initialStore.player,
    });

    this._tableProvider = new ContextProvider(this, {
      context: tableContext,
      initialValue: initialStore.table,
    });

    this._croupierProvider = new ContextProvider(this, {
      context: croupierContext,
      initialValue: initialStore.croupier,
    });

    this._scoreProvider = new ContextProvider(this, {
      context: scoreContext,
      initialValue: initialStore.score,
    });

    this._uiProvider = new ContextProvider(this, {
      context: uiContext,
      initialValue: initialStore.ui,
    });

    // Push new context values whenever the store notifies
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

    // Debounced save — trailing 300 ms so rapid state changes don't hammer storage.
    this._saveTimer = null;
    this._debouncedSave = () => {
      clearTimeout(this._saveTimer);
      this._saveTimer = setTimeout(() => this.store.saveToLocalStorage(), 300);
    };
    this.store.subscribe(() => this._debouncedSave());

    // Flush any pending save when the page is unloaded.
    this._onPageHide = () => {
      clearTimeout(this._saveTimer);
      this.store.saveToLocalStorage();
    };
    window.addEventListener('pagehide', this._onPageHide);

    // Subscribe to store lifecycle events instead of the store calling us directly.
    // This breaks the previous circular dependency (store → provider → store).
    this.store.on('roundWon', ({ modal, tab }) => {
      this._openModal(modal, tab);
    });

    this.store.on('gameOver', ({ modal }) => {
      this._openModal(modal);
    });

    this.store.on('scoreOverflow', ({ round }) => {
      // Notify player that the score has exceeded calculable limits
      this.store.addNotification(
        `Round ${round}: score too high to calculate — you win!`,
        'info',
      );
    });

    this.store.on('localeRestored', ({ locale }) => {
      setLocale(locale);
    });

    setTimeout(() => this.store.loadFromLocalStorage(), 0);
  }

  connectedCallback() {
    super.connectedCallback();

    this.addEventListener('start', this.handleStart);
    this.addEventListener('card-toggle', this.handleCardToggle);
    this.addEventListener('reset', this.resetGame);
    this.addEventListener('restartgame', this.handleStart);
    this.addEventListener('play', this.playCards);
    this.addEventListener('discard', this.handleDiscard);
    this.addEventListener('handsortby', this.handleSortBy);
    this.addEventListener('showmodal', this.showModal);
    this.addEventListener('commitphase', this.onCommitPhase);
    this.addEventListener('quitgame', this.quitGame);
    this.addEventListener('sell', this.onSell);
    this.addEventListener('buy', this.onBuy);
    this.addEventListener('savesettings', this.onSaveSettings);
    this.addEventListener('cleardata', this.onClearData);
    checkConsent();
    // Forward showmodal events from document.body (consent banner lives there)
    // so consent links can open the help modal.
    this._docModalForwarder = ev => {
      if (ev.target !== this && !this.contains(ev.target)) {
        this.showModal(ev);
      }
    };
    document.addEventListener('showmodal', this._docModalForwarder);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('start', this.handleStart);
    this.removeEventListener('card-toggle', this.handleCardToggle);
    this.removeEventListener('reset', this.resetGame);
    this.removeEventListener('restartgame', this.handleStart);
    this.removeEventListener('play', this.playCards);
    this.removeEventListener('discard', this.handleDiscard);
    this.removeEventListener('handsortby', this.handleSortBy);
    this.removeEventListener('showmodal', this.showModal);
    this.removeEventListener('commitphase', this.onCommitPhase);
    this.removeEventListener('quitgame', this.quitGame);
    this.removeEventListener('sell', this.onSell);
    this.removeEventListener('buy', this.onBuy);
    this.removeEventListener('savesettings', this.onSaveSettings);
    this.removeEventListener('cleardata', this.onClearData);
    document.removeEventListener('showmodal', this._docModalForwarder);
    clearTimeout(this._saveTimer);
    window.removeEventListener('pagehide', this._onPageHide);
  }

  onCommitPhase(ev) {
    return this.store.commit(ev);
  }

  handleStart() {
    this.store.startGame();
  }

  playCards() {
    this.store.playCards();
  }

  handleDiscard() {
    this.store.discardCards();
  }

  handleCardToggle(ev) {
    this.store.toggleHoldCard(ev.detail);
  }

  handleSortBy(ev) {
    this.store.handleSortBy(ev.detail);
  }

  resetGame() {
    this.store.resetGame();
  }

  /**
   * Opens a modal by name. Called both from DOM events (showmodal) and from
   * store lifecycle events (roundWon / gameOver).
   */
  _openModal(modalName, tab) {
    this.store.showModal({ modal: modalName, tab });

    const querySelectors = {
      help: '#help',
      'next-round': '#next-round',
      'game-over': '#game-over',
    };

    const modal = this.querySelector(querySelectors[modalName]);
    if (modal) modal.showModal();
  }

  showModal(ev) {
    this._openModal(ev.detail.modal, ev.detail.tab);
  }

  startNextRound() {
    this.store.startNextRound();
    this.querySelector('#next-round').closeModal();
  }

  // eslint-disable-next-line class-methods-use-this
  get loadingPage() {
    return html`<div class="loading container">LOADING...</div>`;
  }

  quitGame() {
    window.history.pushState({}, '', BASE_URL);
    this.resetGame();
  }

  onBuy(ev) {
    this.store.handleBuy(ev);
  }

  onSell(ev) {
    this.store.handleSell(ev);
  }

  onSaveSettings(ev) {
    const { locale } = ev.detail;
    if (locale) {
      this.store.setLocale(locale);
      setLocale(locale);
    }
  }

  onClearData() {
    this.store.clearSavedData();
    this.quitGame();
  }

  render() {
    return html`
      ${super.render()}
      <scp-help id="help" @quitgame=${this.quitGame}></scp-help>
      <scp-next-round
        id="next-round"
        @nextround=${this.startNextRound}
        @quitgame=${this.quitGame}
        @buy=${this.onBuy}
        @sell=${this.onSell}
      ></scp-next-round>
      <scp-game-over
        id="game-over"
        @quitgame=${this.quitGame}
        @restart=${this.handleStart}
      ></scp-game-over>
    `;
  }
}

export default SCPProvider;
customElements.define('scp-provider', SCPProvider);
