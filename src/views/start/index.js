import { PDS } from 'pure-ds';
import { html, LitElement } from 'lit';

const startGame = () => {
  window.history.pushState({}, '', '/game');
};

const styles = PDS.createStylesheet(`
  :host {
    display: grid;
    width: 100vw;
    height: 100vh;
    justify-items: center;
    align-items: center;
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

  render() {
    return html`
      <button class="btn-outline" @click=${startGame}>START</button>
    `;
  }
}

export default ViewStart;
