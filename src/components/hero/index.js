import { html, LitElement } from 'lit';

export default class Hero extends LitElement {
  static get properties() {
    return {
      _gameProviderRef: { state: true },
    };
  }

  constructor() {
    super();
    this._gameProviderRef = null;
  }

  connectedCallback() {
    super.connectedCallback();
    console.log('Hero PokerGame connected');

    this.addEventListener('start', this.handleStart);
    this.addEventListener('card-toggle', this.handleCardToggle);
    this.addEventListener('reset', this.handleReset);
    this.addEventListener('play', this.handlePlay);
    this.addEventListener('discard', this.handleDiscard);
    this.addEventListener('handsortby', this.onHandSortBy);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('start', this.handleStart);
    this.removeEventListener('card-toggle', this.handleCardToggle);
    this.removeEventListener('reset', this.handleReset);
    this.removeEventListener('play', this.handlePlay);
    this.removeEventListener('discard', this.handleDiscard);
    this.removeEventListener('handsortby', this.onHandSortBy);
  }

  handleStart() {
    this._gameProviderRef = this.shadowRoot.querySelector('game-provider');
    if (this._gameProviderRef) {
      console.log('Hero handle start');
      this._gameProviderRef.store.startGame();
    }
  }

  handlePlay() {
    this._gameProviderRef = this.shadowRoot.querySelector('game-provider');
    if (this._gameProviderRef) {
      console.log('Hero handlePlay');
      this._gameProviderRef.store.playCards();
    }
  }

  handleDiscard() {
    this._gameProviderRef = this.shadowRoot.querySelector('game-provider');
    if (this._gameProviderRef) {
      console.log('Hero handleDiscard');
      this._gameProviderRef.store.discardCards();
    }
  }

  handleCardToggle(event) {
    if (this._gameProviderRef && this._gameProviderRef.store) {
      console.log('Hero handle card toggle event:', event.detail);
      this._gameProviderRef.store.toggleHoldCard(event.detail);
    }
  }

  onHandSortBy(ev) {
    if (this._gameProviderRef && this._gameProviderRef.store) {
      console.log('Hero handle card toggle event:', ev.detail);
      this._gameProviderRef.store.handleSortBy(ev.detail);
    }
  }

  handleReset() {
    if (this._gameProviderRef && this._gameProviderRef.store) {
      console.log('Hero handle reset event');
      this._gameProviderRef.store.resetGame();
      this._gameProviderRef.store.addNotification('Game reset!', 'info');
    }
  }

  render() {
    return html`
      <game-provider>
        <slot></slot>
      </game-provider>
    `;
  }
}
