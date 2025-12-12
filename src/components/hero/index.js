import { html, LitElement } from 'lit';

export default class Hero extends LitElement {
  static get properties() {
    return {
      _gameProviderRef: { state: true },
      _helpModal: { state: true },
    };
  }

  constructor() {
    super();
    this._gameProviderRef = null;
    this._helpModal = null;
  }

  connectedCallback() {
    super.connectedCallback();
    console.log('Hero PokerGame connected');

    this.addEventListener('start', this.handleStart);
    this.addEventListener('card-toggle', this.handleCardToggle);
    this.addEventListener('reset', this.handleReset);
    this.addEventListener('play', this.handlePlay);
    this.addEventListener('discard', this.handleDiscard);
    this.addEventListener('handsortby', this.handleSortBy);
    this.addEventListener('showmodal', this.showModal);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('start', this.handleStart);
    this.removeEventListener('card-toggle', this.handleCardToggle);
    this.removeEventListener('reset', this.handleReset);
    this.removeEventListener('play', this.handlePlay);
    this.removeEventListener('discard', this.handleDiscard);
    this.removeEventListener('handsortby', this.handleSortBy);
    this.removeEventListener('showmodal', this.showModal);
    this._helpModal = null;
  }

  firstUpdated() {
    this._helpModal = this.shadowRoot.getElementById('help');
  }

  handleStart() {
    this.setProvider();
    if (this._gameProviderRef) {
      console.log('Hero handle start');
      this._gameProviderRef.store.startGame();
    }
  }

  handlePlay() {
    this.setProvider();
    if (this._gameProviderRef) {
      console.log('Hero handlePlay');
      this._gameProviderRef.store.playCards();
    }
  }

  handleDiscard() {
    this.setProvider();
    if (this._gameProviderRef) {
      console.log('Hero handleDiscard');
      this._gameProviderRef.store.discardCards();
    }
  }

  handleCardToggle(event) {
    this.setProvider();
    if (this._gameProviderRef && this._gameProviderRef.store) {
      console.log('Hero handle card toggle event:', event.detail);
      this._gameProviderRef.store.toggleHoldCard(event.detail);
    }
  }

  handleSortBy(ev) {
    this.setProvider();
    if (this._gameProviderRef && this._gameProviderRef.store) {
      console.log('Hero handle card toggle event:', ev.detail);
      this._gameProviderRef.store.handleSortBy(ev.detail);
    }
  }

  handleReset() {
    this.setProvider();
    if (this._gameProviderRef && this._gameProviderRef.store) {
      console.log('Hero handle reset event');
      this._gameProviderRef.store.resetGame();
    }
  }

  showModal(ev) {
    this.setProvider();
    if (this._gameProviderRef && this._gameProviderRef.store) {
      console.log('Hero handle reset event');
      this._gameProviderRef.store.showModal(ev.detail);
      this._helpModal.showModal();
    }
  }

  setProvider() {
    this._gameProviderRef = this.shadowRoot.querySelector('scp-provider');
    return this._gameProviderRef;
  }

  render() {
    return html`
      <scp-provider>
        <slot></slot>
        <scp-help id="help"></scp-help>
      </scp-provider>
    `;
  }
}
