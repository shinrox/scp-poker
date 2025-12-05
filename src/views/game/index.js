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

  render() {
    return html`
      <custom-sidebar></custom-sidebar>
      <div id="game-area"></div>
    `;
  }
}

export default ViewGame;
