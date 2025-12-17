import { PDS } from 'pure-ds';
import { LitElement, html, css } from 'lit';

const styles = PDS.createStylesheet(css`
  dialog {
    border: 0;
    padding: var(--spacing-3);
    max-width: 95vw;
    max-height: 85vh;
    width: 100%;
    height: 100%;
    border-radius: var(--radius-sm);
    box-shadow: var(--shadow-lg);
    margin: 0 auto;

    @media only screen and (min-width: 700px) {
      max-width: 80vw;
    }
  }

  dialog[open] {
    display: grid;
    grid-template-rows: auto 1fr;
    grid-template-columns: 1fr;
    transform: translateY(-50%);
    top: 50%;
  }

  dialog::backdrop {
    background-color: rgba(0, 0, 0, 0.5);
  }

  .dialog__header {
    border-bottom: 1px solid var(--color-accent-100);
    display: grid;
    gap: var(--spacing-3);
    grid-template-columns: 1fr auto;
    align-items: center;
  }

  .dialog__header-content {
    overflow-x: auto;
    max-width: 100%;
    padding: var(--spacing-2) 0;
  }
`);

class SCPModal extends LitElement {
  static properties = {
    hideCloseButton: { type: Boolean },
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
    return !this.hideCloseButton
      ? html`<button
          class="btn-outline icon-only close-button btn-sm"
          @click="${this.closeModal}"
        >
          <pds-icon icon="x" size="md"></pds-icon>
        </button>`
      : null;
  }

  render() {
    return html`
      <dialog id="dialog">
        <div class="dialog__header">
          <div class="dialog__header-content">
            <slot name="header" class="dialog-header-slot"></slot>
          </div>

          ${this.closeButton()}
        </div>
        <slot></slot>
      </dialog>
    `;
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
}

export default SCPModal;
