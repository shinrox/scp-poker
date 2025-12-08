import { html, LitElement } from 'lit';
import { ContextProvider } from '@lit/context';

import GameStore from '../../core/GameStore.js';

import {
  gameContext,
  playerContext,
  tableContext,
  croupierContext,
  scoreContext,
  uiContext,
} from '../../core/context.js';

class GameProvider extends LitElement {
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
    this.store = new GameStore();

    // Initialize context providers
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

      console.log(
        'default subscribe',
        { ...this.store.game },
        { ...this.store.player },
        { ...this.store.table },
        { ...this.store.croupier },
        { ...this.store.score },
        { ...this.store.ui },
      );

      this._gameProvider.setValue({ ...this.store.game });
      this._playerProvider.setValue({ ...this.store.player });
      this._tableProvider.setValue({ ...this.store.table });
      this._croupierProvider.setValue({ ...this.store.croupier });
      this._scoreProvider.setValue({ ...this.store.score });
      this._uiProvider.setValue({ ...this.store.ui });
    });

    // // Load saved state
    // setTimeout(() => this.store.loadFromLocalStorage(}, 0);

    // // Auto-save on changes
    // this.store.subscribe(() => {
    //   this.store.saveToLocalStorage();
    // });
  }

  render() {
    return html` <slot></slot> `;
  }
}

export default GameProvider;
