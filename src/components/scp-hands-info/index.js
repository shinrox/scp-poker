import { PDS } from '@pure-ds/core';
import { html, css } from 'lit';
import { msg } from '@lit/localize';
import CoreConsumer from '../core-consumer/index.js';
import { ICONS_SPRITE } from '../../core/utils/paths.js';


const styles = PDS.createStylesheet(css`
  :host {
    display: block;

    td,
    th {
      text-align: center;
    }
  }
`);

class SCPHandsInfo extends CoreConsumer {
  constructor() {
    super();
    this.adoptConsumer('table');
  }

  async connectedCallback() {
    super.connectedCallback();

    await PDS.adoptLayers(
      this.shadowRoot,
      ['tokens', 'primitives', 'components', 'utilities'],
      [styles],
    );
  }

  renderHands() {
    const hands = Object.values(this.table?.payoutTable || {});
    return hands.map(
      hand => html`
        <tr class="scp-hand-info">
          <td>${hand.lvl}</td>
          <td class="text-center">${hand.name}</td>
          <td class="text-center">
            <span class="badge badge-outline badge-primary badge-xl">
              <span class="badge badge-info badge-lg">${hand.score}</span>
              <scp-icon
                sprite="${ICONS_SPRITE}"
                icon="x"
              ></scp-icon>
              <span class="badge badge-danger badge-lg">
                ${hand.multiplier}
              </span>
            </span>
          </td>
          <td class="text-right">${hand.timesPlayed}</td>
        </tr>
      `,
    );
  }

  render() {
    return html`
      <table class="table-striped">
        <tr>
          <th>${msg('Lvl')}</th>
          <th class="text-center">${msg('Name')}</th>
          <th class="text-center">${msg('Score')}</th>
          <th class="text-right">${msg('# Played')}</th>
        </tr>
        <tbody>
          ${this.renderHands()}
        </tbody>
      </table>
    `;
  }
}

export default SCPHandsInfo;
customElements.define('scp-hands-info', SCPHandsInfo);
