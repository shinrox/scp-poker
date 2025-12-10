import { PDS } from 'pure-ds';
import { css, html, LitElement } from 'lit';

import { iconBuilder } from '../../icons/scp-logo.js';

const styles = PDS.createStylesheet(css`
  :host {
    display: grid;
    width: 100vw;
    height: 100vh;
    justify-content: center;
    align-content: center;

    > .game-title {
      text-align: center;
      font-size: 70px;
      font-weight: 100;

      > svg {
        margin: 0 -12px;
        vertical-align: middle;
      }
    }

    .svg-shadow {
      filter: drop-shadow(1px 3px 4px rgba(0, 0, 0, 0.15))
        drop-shadow(1px 2px 3px rgba(0, 0, 0, 0.05));
    }
  }
`);

export class ViewStart extends LitElement {
  static properties = {
    player: { type: Object },
    game: { type: Object },
  };

  constructor() {
    super();
    this.player = {};
    this.game = {};
  }

  async connectedCallback() {
    super.connectedCallback();

    await PDS.adoptLayers(
      this.shadowRoot,
      ['primitives', 'components'],
      [styles],
    );
  }

  startGame() {
    window.history.pushState({}, '', '/game');
    return this;
  }

  render() {
    return html`
      <h4 class="game-title">
        <span>S.C.P</span>
        ${iconBuilder('1em')}
        <span>KER</span>
      </h4>
      <button class="btn-outline" @click=${this.startGame}>START</button>
    `;
  }
}

export default ViewStart;
