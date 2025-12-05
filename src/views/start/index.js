import { PDS } from 'pure-ds';
import { html, LitElement } from 'lit';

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

  _startGame(e) {
    console.log('start', e);
    console.log(this);
    window.history.pushState({}, '', '/game');
  }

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
      <div id="view-start">
        <button class="btn-outline" @click=${this._startGame}>START</button>
      </div>
    `;
  }
}

export default ViewStart;
