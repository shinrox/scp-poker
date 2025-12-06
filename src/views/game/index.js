import { PDS } from 'pure-ds';
import { html, LitElement } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { createTable } from '../../core/Table.js';

const styles = PDS.createStylesheet(`
  :host {
    display: grid;
    width: 100vw;
    height: 100vh;
    grid-template-columns: 280px 1fr;
    grid-template-rows: 1fr;
  }

  #game-table {
    display: grid;
    align-content: end;
  }

  .played-cards {
    width: 100%;
    height: 200px;
    overflow-x: auto;
    align-items: center;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(70px, 1fr));
    grid-template-rows: 1fr;
    grid-auto-rows: 0;
    gap: var(--spacing-3);
    padding: 0 var(--spacing-4);
  }
`);

export class ViewGame extends LitElement {
  static properties = {
    player: { type: Object },
    table: { type: Object, attribute: false },
  };

  constructor() {
    super();
    this.player = {};
    this.table = createTable();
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
      ['tokens', 'primitives', 'components', 'utilities'],
      [styles],
    );
  }

  render() {
    return html`
      <custom-sidebar .gameState=${this.gameState}></custom-sidebar>
      <div id="game-table">
        <div class="played-cards">
          ${repeat(
            this.table.croupier.getPlayerHand(),
            card => card,
            card => {
              const [, naipe] = card.split('');
              return html`
                <custom-card card=${card} naipe=${naipe}></custom-card>
              `;
            },
          )}
        </div>
      </div>
    `;
  }
}

export default ViewGame;
