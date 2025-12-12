import { PDS } from 'pure-ds';
import { html, css } from 'lit';
import CoreConsumer from '../core-consumer/index.js';

const styles = PDS.createStylesheet(css`
  .help-content {
    overflow-y: auto;
  }

  .help-header {
    display: flex;
    justify-content: space-around;
    gap: var(--spacing-4);
  }

  .large-div {
    height: 10000px;
  }
`);

class SCPHelp extends CoreConsumer {
  static properties = {
    activeModal: { type: String, state: true },
    activeModalTab: { type: String, state: true },
    buttons: { type: Array, state: true },
  };

  constructor() {
    super();
    this.adoptConsumer('ui');

    if (this.ui) {
      this.activeModal = this.ui.activeModal;
      this.activeModalTab = this.ui.activeModalTab;
    }

    this.buttons = [
      { label: 'Help', tab: 'help' },
      { label: 'Deck', tab: 'deck' },
      { label: 'Hands', tab: 'hands' },
      { label: 'Jokers', tab: 'jokers' },
      { label: 'Settings', tab: 'settings' },
    ];

    console.log('constructor', this.activeModalTab, this.activeModal);
  }

  async connectedCallback() {
    super.connectedCallback();

    await PDS.adoptLayers(
      this.shadowRoot,
      ['tokens', 'primitives', 'components', 'utilities'],
      [styles],
    );
  }

  firstUpdated() {
    this.dialog = this.shadowRoot.getElementById('help-modal');
  }

  showModal() {
    this.activeModal = this.ui?.activeModal;
    this.activeModalTab = this.ui?.activeModalTab;

    this.dialog.showModal();
  }

  closeModal() {
    this.dialog.close();
  }

  changeTab(ev) {
    const tab = ev.target.getAttribute('data-tab');
    this.activeModalTab = tab;
  }

  renderHeader() {
    return html`<div slot="header" class="help-header">
      ${this.buttons.map(
        ({ label, tab }) => html`
          <button
            key=${tab}
            class=${this.activeModalTab === tab ? 'btn-primary' : 'btn-outline'}
            data-tab=${tab}
            @click=${this.changeTab}
          >
            ${label}
          </button>
        `,
      )}
    </div>`;
  }

  render() {
    console.log('modal', this.activeModalTab, this.activeModal);
    return html`
      <scp-dialog id="help-modal">
        ${this.renderHeader()}
        <div class="help-content container">
          <div class="large-div">
            ${this.activeModal} ${this.activeModalTab}
          </div>
        </div>
      </scp-dialog>
    `;
  }
}

export default SCPHelp;
