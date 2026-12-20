import { PDS } from '@pure-ds/core';
import { css, html, LitElement } from 'lit';
import { msg, updateWhenLocaleChanges } from '@lit/localize';
import { ICONS_SPRITE, BASE_URL } from '../../core/utils/paths.js';

const styles = PDS.createStylesheet(css`
  :host {
    display: grid;
    justify-content: center;
    align-content: center;
    row-gap: var(--spacing-4);
    position: relative;

    > .game-title {
      text-align: center;
      font-size: 3rem;
      font-weight: 100;
      margin: 0;
      white-space: nowrap;
      line-height: 1.5;

      scp-icon {
        margin: 0 calc(var(--spacing-1) * -1);
        vertical-align: middle;
      }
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

    .game-footer {
      text-align: center;
      font-size: 0.8rem;
      position: absolute;
      bottom: 0;
      left: 0;
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--spacing-2);

      .bmc-link {
        display: inline-block;
        opacity: 0.75;
        transition: opacity 0.2s;
        &:hover {
          opacity: 1;
        }
      }

      .license-link {
        color: var(--color-text-primary);
      }

      .bmc-img {
        height: 36px;
        width: auto;
        display: block;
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
    updateWhenLocaleChanges(this);

    this._shortcuts = {
      n: this.startGame,
      l: this.loadGame,
      i: this.showInfo,
      m: this.showSettings,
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

  startGame() {
    window.history.pushState({}, '', `${BASE_URL}game`);
  }

  loadGame() {}

  showInfo() {
    this.dispatchEvent(
      new CustomEvent('showmodal', {
        composed: true,
        bubbles: true,
        detail: { modal: 'help', tab: 'info' },
      }),
    );
  }

  showSettings() {
    this.dispatchEvent(
      new CustomEvent('showmodal', {
        composed: true,
        bubbles: true,
        detail: { modal: 'help', tab: 'settings' },
      }),
    );
  }

  closeModal(id) {
    this.shadowRoot.getElementById(id).close();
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
        <span>S.C.P. P</span>
        <scp-icon sprite="${ICONS_SPRITE}" icon="scp" size="1em"></scp-icon>
        <span>KER</span>
      </h4>

      <button
        class="btn-primary"
        title=${msg('New game')}
        data-shortchut="n"
        @click=${this.startGame}
      >
        ${msg('NEW GAME (N)')}
      </button>

      <button
        class="btn-primary"
        title=${msg('Load game')}
        data-shortchut="l"
        @click=${this.loadGame}
      >
        ${msg('LOAD GAME (L)')}
      </button>

      <div class="game-options">
        <button
          class="game-info btn-primary"
          title=${msg('Game info')}
          data-shortchut="i"
          @click=${this.showInfo}
        >
          ${msg('INFO (I)')}
        </button>

        <button
          class="game-settings btn-primary"
          title=${msg('Game settings')}
          data-shortchut="m"
          @click=${this.showSettings}
        >
          <scp-icon sprite="${ICONS_SPRITE}" icon="gear" size="1em"></scp-icon>
          (M)
        </button>
      </div>

      <div class="game-footer">
        <a
          class="bmc-link"
          href="https://buymeacoffee.com/shinrox"
          target="_blank"
          rel="noopener noreferrer"
          title=${msg('Buy me a coffee')}
        >
          <img
            src="${BASE_URL}icons/bmc-button.svg"
            alt="Buy me a coffee"
            class="bmc-img"
          />
        </a>
        <p>
          &copy; ${new Date().getFullYear()} JS.G |
          ${msg('All rights reserved')} |
          <a
            class="license-link"
            href="#"
            @click=${e => {
              e.preventDefault();
              this.showInfo();
            }}
            >${msg('license')}</a
          >
        </p>
      </div>
    `;
  }
}

export default ViewStart;
customElements.define('view-start', ViewStart);
