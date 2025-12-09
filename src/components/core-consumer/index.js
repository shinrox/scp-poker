import { ContextConsumer } from '@lit/context';
import { LitElement } from 'lit';

import {
  gameContext,
  playerContext,
  tableContext,
  croupierContext,
  scoreContext,
  uiContext,
} from '../../core/context.js';

class CoreConsumer extends LitElement {
  constructor() {
    super();
    this.game = null;
    this.player = null;
    this.table = null;
    this.croupier = null;
    this.score = null;
    this.ui = null;

    this._gameConsumer = new ContextConsumer(this, {
      context: gameContext,
      subscribe: true,
      callback: value => {
        if (value !== this.game) {
          this.game = value;
          this.requestUpdate();
        }
      },
    });

    this._playerConsumer = new ContextConsumer(this, {
      context: playerContext,
      subscribe: true,
      callback: value => {
        if (value !== this.player) {
          this.player = value;
          this.requestUpdate();
        }
      },
    });

    this._tableConsumer = new ContextConsumer(this, {
      context: tableContext,
      subscribe: true,
      callback: value => {
        if (value !== this.table) {
          this.table = value;
          this.requestUpdate();
        }
      },
    });

    this._croupierConsumer = new ContextConsumer(this, {
      context: croupierContext,
      subscribe: true,
      callback: value => {
        if (value !== this.croupier) {
          this.croupier = value;
          this.requestUpdate();
        }
      },
    });

    this._scoreConsumer = new ContextConsumer(this, {
      context: scoreContext,
      subscribe: true,
      callback: value => {
        if (value !== this.score) {
          this.score = value;
          this.requestUpdate();
        }
      },
    });

    this._uiConsumer = new ContextConsumer(this, {
      context: uiContext,
      subscribe: true,
      callback: value => {
        if (value !== this.ui) {
          this.ui = value;
          this.requestUpdate();
        }
      },
    });
  }
}

export default CoreConsumer;
