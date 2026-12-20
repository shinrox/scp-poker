import { PDS } from '@pure-ds/core';
import { html, css } from 'lit';
import { msg } from '@lit/localize';
import CoreConsumer from '../core-consumer/index.js';
import { ICONS_SPRITE } from '../../core/utils/paths.js';

const styles = PDS.createStylesheet(css`
  :host {
    display: block;
  }

  .help-content {
    overflow-y: auto;
    padding: 0;
  }

  .help-header {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--spacing-2);
    text-align: center;
  }

  .settings__quit {
    text-transform: uppercase;
    margin-top: var(--spacing-4);
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--spacing-2);
    font-size: var(--font-size-sm);

    &:hover,
    &:focus-visible {
      border-color: var(--scp-color-border-strong);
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
    const isGame = window.location.pathname.includes('/game');
    const all = [
      { label: msg('Info (I)'), tab: 'info', icon: 'info' },
      { label: msg('How to Play'), tab: 'howtoplay', icon: 'question' },
      { label: msg('Deck (D)'), tab: 'deck', icon: 'card-stack' },
      { label: msg('Hands (H)'), tab: 'hands', icon: 'hand' },
      { label: msg('Jokers (J)'), tab: 'jokers', icon: 'jester-hat' },
      { label: msg('Vouchers'), tab: 'vouchers', icon: 'coin-vertical' },
      { label: msg('Settings (M)'), tab: 'settings', icon: 'gear' },
    ];
    if (isGame) return all;
    return all.filter(
      b => b.tab === 'info' || b.tab === 'howtoplay' || b.tab === 'settings',
    );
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
    this.dialog.closeModal();
  }

  quitAndClose() {
    // Close the inner native dialog directly, bypassing the animation,
    // so the event is not trapped, then dispatch quitgame.
    const inner = this.dialog?.shadowRoot?.getElementById('dialog');
    if (inner) {
      inner.close();
    }
    this.dispatchEvent(
      new CustomEvent('quitgame', { bubbles: true, composed: true }),
    );
  }

  changeTab(ev) {
    const tab = ev.currentTarget.getAttribute('data-tab');
    this.activeModalTab = tab;
    this.updateComplete.then(() => {
      const content = this.shadowRoot?.querySelector('.help-content');
      if (content) content.scrollTop = 0;
    });
  }

  renderContent() {
    const self = this;
    const contentTemplate = {
      info() {
        return html`<scp-info></scp-info>`;
      },
      howtoplay() {
        return html`<scp-how-to-play></scp-how-to-play>`;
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
        const isGame = window.location.pathname.includes('/game');
        return html`
          <scp-settings></scp-settings>
          ${isGame
            ? html`
                <button
                  class="btn-outline settings__quit"
                  type="button"
                  @click=${() => {
                    self.closeModal();
                    self.dispatchEvent(
                      new CustomEvent('restartgame', {
                        bubbles: true,
                        composed: true,
                      }),
                    );
                  }}
                >
                  <scp-icon
                    sprite="${ICONS_SPRITE}"
                    icon="arrows-clockwise"
                    size="1em"
                  ></scp-icon>
                  ${msg('Restart')}
                </button>
                <button
                  class="btn-outline settings__quit"
                  type="button"
                  @click=${() => {
                    self.quitAndClose();
                  }}
                >
                  ${msg('Quit')}
                </button>
              `
            : ''}
        `;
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
        ({ label, tab, icon }) => html`
          <button
            key=${tab}
            class="icon-only ${this.activeModalTab === tab
              ? 'btn-primary'
              : 'btn-outline'}"
            data-tab=${tab}
            title=${label}
            aria-label=${label}
            aria-pressed=${this.activeModalTab === tab ? 'true' : 'false'}
            @click=${this.changeTab}
          >
            <scp-icon
              sprite="${ICONS_SPRITE}"
              icon=${icon}
              size="1.2em"
            ></scp-icon>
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
customElements.define('scp-help', SCPHelp);
