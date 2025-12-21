import { PDS } from '@pure-ds/core';
import { html, css, LitElement } from 'lit';

const styles = PDS.createStylesheet(css`
  :host {
    display: grid;
    width: 100dvw;
    height: 100dvh;
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr;

    @media only screen and (min-width: 700px) {
      grid-template-columns: 220px 1fr;
      grid-template-rows: 1fr;
    }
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

  async firstUpdated() {
    await this.updateComplete;
    this.dispatchEvent(
      new CustomEvent('start', {
        composed: true,
        bubbles: true,
        detail: { type: 'start' },
      }),
    );
  }

  render() {
    return html`
      <scp-sidebar class="surface-overlay smart-surfaces-surface"></scp-sidebar>
      <scp-table id="game-table"></scp-table>
    `;
  }
}

export default ViewGame;
