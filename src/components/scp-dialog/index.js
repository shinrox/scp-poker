import { PDS } from '@pure-ds/core';
import { LitElement, html, css, nothing } from 'lit';

const styles = PDS.createStylesheet(css`
  dialog {
    border: 0;
    padding: var(--spacing-3);
    max-width: 1200px;
    max-height: 85vh;
    width: 95vw;
    height: 100%;
    border-radius: var(--radius-sm);
    box-shadow: var(--shadow-lg);
    margin: 0 auto;
  }

  dialog[open] {
    display: grid;
    grid-template-rows: auto 1fr;
    grid-template-columns: 1fr;
    transform: translateY(-50%);
    top: 50%;
  }

  dialog:not([open]) {
    pointer-events: none;
    opacity: 0;
  }

  dialog::backdrop {
    background-color: rgba(0, 0, 0, 0.5);
  }

  .dialog__header {
    border-bottom: 1px solid var(--scp-color-border);
    display: grid;
    gap: var(--spacing-3);
    grid-template-columns: 1fr auto;
    align-items: center;
  }

  .dialog__header-content {
    overflow-x: auto;
    max-width: 100%;
    padding: var(--spacing-2) 0;

    &:focus-visible {
      outline: none;
    }
  }
`);

class SCPModal extends LitElement {
  static renderMode = 'light';

  static properties = {
    hideClose: { type: Boolean, attribute: 'hide-close' },
    noCancel: { type: Boolean, attribute: 'no-cancel' },
  };

  async connectedCallback() {
    super.connectedCallback();

    await PDS.adoptLayers(
      this.shadowRoot,
      ['tokens', 'primitives', 'components', 'utilities'],
      [styles],
    );
  }

  closeButton() {
    return !this.hideClose
      ? html`<button
          class="btn-outline icon-only close-button btn-sm"
          @click="${this.closeModal}"
        >
          <pds-icon
            sprite="/public/icons/scp-icons.svg"
            icon="x"
            size="md"
          ></pds-icon>
        </button>`
      : nothing;
  }

  firstUpdated() {
    this.dialog = this.shadowRoot.getElementById('dialog');
  }

  showModal() {
    this.dialog.showModal();
  }

  closeModal() {
    this.dialog.close();
    this.dispatchEvent(new CustomEvent('close', { detail: 'close' }));
  }

  handleEsc(ev) {
    if (ev.key === 'Escape' && this.noCancel) {
      ev.preventDefault();
      ev.stopImmediatePropagation();
      ev.stopPropagation();
    }
  }

  render() {
    return html`
      <dialog class="surface-overlay" id="dialog" @keydown=${this.handleEsc}>
        <div class="dialog__header">
          <div class="dialog__header-content">
            <slot name="header" class="dialog__header--slot"></slot>
          </div>

          ${this.closeButton()}
        </div>
        <slot></slot>
      </dialog>
    `;
  }
}

export default SCPModal;
