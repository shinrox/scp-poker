import { PDS } from '@pure-ds/core';
import { css, html, LitElement } from 'lit';

const styles = PDS.createStylesheet(css`
  :host {
    display: grid;
    width: 100vw;
    height: 100vh;
    justify-content: center;
    align-content: center;
    row-gap: var(--spacing-4);

    > .game-title {
      text-align: center;
      font-size: 4rem;
      font-weight: 100;
      margin: 0;

      svg {
        margin: 0 -15px;
        vertical-align: middle;
      }
    }

    .svg-shadow {
      filter: drop-shadow(1px 3px 4px rgba(0, 0, 0, 0.15))
        drop-shadow(1px 2px 3px rgba(0, 0, 0, 0.05));
    }

    .game-options {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: var(--spacing-4);

      > .game-info {
        flex: 1;
      }
    }
  }
`);

export class ViewStart extends LitElement {
  static properties = {
    player: { type: Object },
    game: { type: Object },
  };

  _shortcuts = {};

  constructor() {
    super();

    this._shortcuts = {
      n: this.startGame,
      l: this.loadGame,
      i: this.showInfo,
      s: this.showSettings,
    };
  }

  async connectedCallback() {
    super.connectedCallback();

    await PDS.adoptLayers(
      this.shadowRoot,
      ['tokens', 'primitives', 'utilities', 'components'],
      [styles],
    );

    this.onKeyUp = this.onKeyUp.bind(this);
    document.addEventListener('keyup', this.onKeyUp);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener('keyup', this.onKeyUp);
  }

  startGame() {
    window.history.pushState({}, '', '/game');
    return this;
  }

  loadGame() {
    console.log('load game');
    return this;
  }

  showInfo() {
    console.log('show info');
    return this;
  }

  showSettings() {
    console.log('show settings');
    return this;
  }

  onKeyUp(ev) {
    const fn = this._shortcuts[ev.key];

    if (fn) {
      fn.call(this, ev);
      ev.stopPropagation();
    }
  }

  render() {
    return html`
      <h4 class="game-title">
        <span>S.C.P</span>
        <pds-icon
          sprite="/src/icons/scp-icons.svg"
          icon="scp"
          size="1em"
        ></pds-icon>
        <span>KER</span>
      </h4>
      <button
        class="btn-outline"
        title="New game"
        data-shortchut="n"
        @click=${this.startGame}
      >
        NEW GAME (N)
      </button>
      <button
        class="btn-outline"
        title="Load game"
        data-shortchut="l"
        @click=${this.loadGame}
      >
        LOAD GAME (L)
      </button>

      <div class="game-options">
        <button
          class="game-info btn-outline"
          title="Game info"
          data-shortchut="i"
          @click=${this.showInfo}
        >
          INFO (I)
        </button>

        <button
          class="game-settings btn-outline"
          title="Game settings"
          data-shortchut="s"
          @click=${this.showSettings}
        >
          <pds-icon icon="gear" aria-label="Game Settings"></pds-icon> (S)
        </button>
      </div>
    `;
  }
}

export default ViewStart;
