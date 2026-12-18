import { PDS } from '@pure-ds/core';
import { LitElement, html, css, nothing } from 'lit';
import { ICONS_SPRITE } from '../../core/utils/paths.js';


const styles = PDS.createStylesheet(css`
  dialog {
    --animation-in-settings: 500ms cubic-bezier(0.25, 0, 0.3, 1) normal;
    --animation-out-settings: 500ms cubic-bezier(0.5, -0.5, 0.1, 1.5) normal;

    max-inline-size: min(90vw, 45ch);
    max-block-size: min(80vh, 100%);
    max-block-size: min(80dvb, 100%);
    border: 0;
    padding: var(--spacing-3);
    max-width: 1200px;
    max-height: 85vh;
    width: 95vw;
    height: 100%;
    border-radius: var(--radius-sm);
    margin: 0 auto;
    display: none;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);

    &.sm {
      max-width: 520px;
      max-height: 550px;
    }

    &[open] {
      display: grid;
      grid-template-rows: auto 1fr;
      grid-template-columns: 1fr;
      animation: slidein var(--animation-in-settings);

      @media (prefers-reduced-motion: reduce) {
        animation: fadein var(--animation-in-settings);
      }
    }

    &.is-hidden {
      animation: minimize var(--animation-out-settings);

      @media (prefers-reduced-motion: reduce) {
        animation: fadeout var(--animation-out-settings);
      }
    }
  }

  dialog::backdrop {
    animation: none;
  }

  dialog[open]::backdrop {
    animation: fadein var(--animation-in-settings);
  }

  dialog.is-hidden::backdrop {
    animation: fadeout var(--animation-out-settings);
  }

  @starting-style {
    dialog {
      opacity: 0;
    }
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

  @keyframes slidein {
    from {
      opacity: 0;
      transform: translate(-50%, 50%);
    }

    to {
      opacity: 1;
      transform: translate(-50%, -50%);
    }
  }

  @keyframes fadein {
    from {
      opacity: 0;
    }

    to {
      opacity: 1;
    }
  }

  @keyframes fadeout {
    to {
      opacity: 0;
    }
  }

  @keyframes minimize {
    to {
      opacity: 0;
      transform: translate(-50%, -50%) scale(0);
    }
  }
`);

class SCPModal extends LitElement {
  static properties = {
    hideClose: { type: Boolean, attribute: 'hide-close' },
    noCancel: { type: Boolean, attribute: 'no-cancel' },
    size: { type: String, attribute: true }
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
          <scp-icon
            sprite="${ICONS_SPRITE}"
            icon="x"
            size="md"
          ></scp-icon>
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
    this.dialog.classList.add('is-hidden');

    this.dialog.addEventListener(
      'animationend',
      () => {
        this.dialog.classList.remove('is-hidden');
        this.dialog.close();
        this.dispatchEvent(new CustomEvent('close', { detail: 'close' }));
      },
      { once: true },
    );
  }

  render() {
    const closedby = this.noCancel ? 'none' : 'any';
    return html`
      <dialog class="surface-overlay ${this.size ?? ''}" closedby="${closedby}" id="dialog">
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
customElements.define('scp-dialog', SCPModal);
