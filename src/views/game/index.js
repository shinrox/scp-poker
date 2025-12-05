import { PDS } from 'pure-ds';
import { html, LitElement } from 'lit';

const styles = PDS.createStylesheet(`
  :host {
    display: grid;
    width: 100vw;
    height: 100vh;
    grid-template-columns: 280px 1fr;
    grid-template-rows: 1fr;
  }
`);

export class ViewGame extends LitElement {
  static properties = {
    player: { type: Object },
  };

  constructor() {
    super();
    this.player = {};
    this.gameState = {
      player: {},
      currHands: 5,
      currDiscards: 5,
      maxDiscards: 5,
      maxHands: 5,
      currCash: 0,
      targetScore: 1000,
      currScore: 0,
    };
  }

  async connectedCallback() {
    super.connectedCallback();

    await PDS.adoptLayers(
      this.shadowRoot,
      ['primitives', 'components'],
      [styles],
    );
  }

  render() {
    return html`
      <custom-sidebar .gameState=${this.gameState}></custom-sidebar>
      <div id="game-app"></div>
    `;
  }
}

export default ViewGame;
