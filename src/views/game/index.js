import { PDS } from '@pure-ds/core';
import { html, css } from 'lit';
import CoreConsumer from '../../components/core-consumer/index.js';

const styles = PDS.createStylesheet(css`
  :host {
    display: grid;
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr;
    align-items: center;
    justify-items: center;
    gap: var(--spacing-3);

    @media only screen and (min-width: 650px) and (max-height: 800px) {
      grid-template-columns: 200px 1fr;
      grid-template-rows: 1fr;

      scp-sidebar {
        margin-top: 0;
        margin-left: 0;
      }
    }

    scp-sidebar {
      max-width: 600px;
      width: 100%;
    }
  }
`);

export class ViewGame extends CoreConsumer {
  async connectedCallback() {
    super.connectedCallback();

    this.adoptConsumer('game');

    await PDS.adoptLayers(
      this.shadowRoot,
      ['tokens', 'primitives', 'components', 'utilities'],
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
      <scp-sidebar
        class="${this.game?.phase} ${this.game?.status}"
      ></scp-sidebar>
      <scp-table id="game-table"></scp-table>
    `;
  }
}

export default ViewGame;
customElements.define('view-game', ViewGame);
