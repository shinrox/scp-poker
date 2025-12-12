import { PDS } from 'pure-ds';
import { html, css, LitElement } from 'lit';

const styles = PDS.createStylesheet(css`
  :host {
    display: grid;
    width: 100vw;
    height: 100vh;
    grid-template-columns: 280px 1fr;
    grid-template-rows: 1fr;
  }
`);

export class ViewGame extends LitElement {
  async connectedCallback() {
    super.connectedCallback();

    await PDS.adoptLayers(
      this.shadowRoot,
      ['tokens', 'primitives', 'utilities', 'components'],
      [styles],
    );
  }

  firstUpdated() {
    const e = new CustomEvent('start', {
      composed: true,
      bubbles: true,
      detail: { type: 'start' },
    });

    this.dispatchEvent(e);
  }

  render() {
    return html`
      <custom-sidebar></custom-sidebar>
      <custom-table id="game-table"></custom-table>
    `;
  }
}

export default ViewGame;
