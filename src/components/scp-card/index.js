import { PDS } from 'pure-ds';
import { html, LitElement } from 'lit';

import { styles } from './styles.js';
import { iconBuilder } from '../../icons/scp-logo.js';

export class CustomCard extends LitElement {
  static properties = {
    label: { type: String },
    suit: { type: String },
    value: { type: String },
    checked: { type: Boolean },
    back: { type: Boolean },
    disabled: { type: Boolean },
    icon: { type: Boolean },
  };

  onKeyUp(e) {
    if (e.key === 'Escape') {
      this.blur();
      e.stopPropagation();
    }
  }

  handleChange(ev) {
    this.checked = ev.target.checked;
    const innerEv = new CustomEvent('cardselected', {
      ...ev,
      composed: true,
      bubbles: true,
      detail: {
        checked: this.checked,
        value: this.value,
        id: this.id,
      },
    });

    this.dispatchEvent(innerEv);
  }

  handleMouseLeave() {
    this.blur();
  }

  async connectedCallback() {
    super.connectedCallback();

    await PDS.adoptLayers(
      this.shadowRoot,
      ['tokens', 'primitives', 'utilities'],
      [styles],
    );

    this.addEventListener('keyup', this.onKeyUp);
  }

  disconnectedCallback() {
    super.disconnectedCallback();

    this.removeEventListener('keyup', this.onKeyUp);
  }

  renderLabel() {
    if (this.back && this.icon) {
      return iconBuilder(50);
    }

    return this.label;
  }

  render() {
    return html`
      <input
        @change=${this.handleChange}
        type="checkbox"
        id="${this.id}-${this.value}"
        .value=${this.value}
        ?disabled=${this.disabled}
      />
      <label
        class="suit-${this.suit} ${this.back ? 'card-back' : ''}"
        for="${this.id}-${this.value}"
        @mouseleave=${this.handleMouseLeave}
      >
        ${this.renderLabel()}
      </label>
    `;
  }
}

export default CustomCard;
