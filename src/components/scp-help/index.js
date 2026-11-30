import { PDS } from '@pure-ds/core';
import { html, css } from 'lit';
import { msg } from '@lit/localize';
import CoreConsumer from '../core-consumer/index.js';

const styles = PDS.createStylesheet(css`
  :host {
    display: block;
  }

  .help-content {
    overflow-y: auto;
    padding: 0;
  }

  .help-header {
    display: grid;
    justify-content: space-around;
    grid-auto-flow: column;
    grid-auto-columns: min-content;
    gap: var(--spacing-4);
    text-align: center;

    @media only screen and (min-width: 650px) {
      justify-content: center;
    }
  }
`);

class SCPHelp extends CoreConsumer {
  static properties = {
    activeModal: { type: String, state: true },
    activeModalTab: { type: String, state: true },
  };

  constructor() {
    super();
    this.adoptConsumer('ui');
    this.activeModal = null;
    this.activeModalTab = null;

    if (this.ui) {
      this.activeModal = this.ui.activeModal;
      this.activeModalTab = this.ui.activeModalTab;
    }
  }

  get buttons() {
    const isGame = window.location.pathname.startsWith('/game');
    const all = [
      { label: msg('Info (I)'), tab: 'info' },
      { label: msg('Deck (D)'), tab: 'deck' },
      { label: msg('Hands (H)'), tab: 'hands' },
      { label: msg('Jokers (J)'), tab: 'jokers' },
      { label: msg('Vouchers'), tab: 'vouchers' },
      { label: msg('Settings (M)'), tab: 'settings' },
    ];
    if (isGame) return all;
    return all.filter(b => b.tab === 'info' || b.tab === 'settings');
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

  renderContent() {
    const contentTemplate = {
      info() {
        return html`<scp-info></scp-info>`;
      },
      deck() {
        return html`<scp-deck-info></scp-deck-info>`;
      },
      hands() {
        return html`<scp-hands-info></scp-hands-info>`;
      },
      jokers() {
        return html`<scp-jokers-list></scp-jokers-list>`;
      },
      vouchers() {
        return html`<scp-vouchers-list></scp-vouchers-list>`;
      },
      settings() {
        return html`<scp-settings></scp-settings>`;
      },
    };

    const content = contentTemplate[this.activeModalTab];

    if (content) {
      return content();
    }

    return null;
  }

  renderHeader() {
    return html`<div slot="header" class="help-header">
      ${this.buttons.map(
        ({ label, tab }) => html`
          <button
            key=${tab}
            class="${this.activeModalTab === tab
              ? 'btn-primary'
              : 'btn-outline'}"
            data-tab=${tab}
            placeholder
            @click=${this.changeTab}
          >
            ${label}
          </button>
        `,
      )}
    </div>`;
  }

  render() {
    return html`
      <scp-dialog id="help-modal">
        ${this.renderHeader()}
        <div class="help-content container">${this.renderContent()}</div>
      </scp-dialog>
    `;
  }
}

export default SCPHelp;
