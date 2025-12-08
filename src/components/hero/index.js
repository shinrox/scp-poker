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
    console.log('PokerGame connected');

    this.addEventListener('start', this.handleStart);
    this.addEventListener('card-toggle', this.handleCardToggle);
    this.addEventListener('reset', this.handleReset);
    this.addEventListener('play', this.handlePlay);
    this.addEventListener('discard', this.handleDiscard);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('start', this.handleStart);
    this.removeEventListener('card-toggle', this.handleCardToggle);
    this.removeEventListener('reset', this.handleReset);
    this.removeEventListener('play', this.handlePlay);
    this.removeEventListener('discard', this.handleDiscard);
  }

  firstUpdated() {
    console.log('PokerGame firstUpdated');
    this._gameProviderRef = this.shadowRoot.querySelector('game-provider');
    if (this._gameProviderRef) {
      console.log('Game provider found');
    }
  }

  handleStart() {
    this._gameProviderRef = this.shadowRoot.querySelector('game-provider');
    console.log('PokerGame start', this._gameProviderRef);
    if (this._gameProviderRef) {
      console.log('Game provider found');
      this._gameProviderRef.store.startGame();
    }
  }

  handlePlay() {
    this._gameProviderRef = this.shadowRoot.querySelector('game-provider');
    console.log('PokerGame start', this._gameProviderRef);
    if (this._gameProviderRef) {
      console.log('Game provider found');
      this._gameProviderRef.store.playCards();
    }
  }

  handleDiscard() {
    this._gameProviderRef = this.shadowRoot.querySelector('game-provider');
    console.log('PokerGame start', this._gameProviderRef);
    if (this._gameProviderRef) {
      console.log('Game provider found');
      this._gameProviderRef.store.discardCards();
    }
  }

  handleCardToggle(event) {
    console.log('Handle card toggle event:', event.detail);
    if (this._gameProviderRef && this._gameProviderRef.store) {
      this._gameProviderRef.store.toggleHoldCard(event.detail);
    }
  }

  handleReset(event) {
    console.log('Handle reset event');
    if (this._gameProviderRef && this._gameProviderRef.store) {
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
