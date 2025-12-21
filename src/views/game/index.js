import { PDS } from '@pure-ds/core';
import { html, css } from 'lit';
import CoreConsumer from '../../components/core-consumer/index.js';

const styles = PDS.createStylesheet(css`
  :host {
    display: grid;
    width: 95dvw;
    height: 95dvh;
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr;
    align-items: center;
    justify-content: center;
    align-self: center;
    justify-self: center;
    gap: var(--spacing-2);

    @media only screen and (min-width: 700px) {
      grid-template-columns: 220px 1fr;
      grid-template-rows: 1fr;

      scp-sidebar {
        margin-top: 0;
        margin-left: 0;
      }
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
      <scp-sidebar class="surface-overlay ${this.game?.phase}"></scp-sidebar>
      <scp-table id="game-table"></scp-table>
    `;
  }
}

export default ViewGame;
