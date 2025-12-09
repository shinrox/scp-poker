import { PDS } from 'pure-ds';
import { html, LitElement } from 'lit';

import { styles } from './styles.js';

export class CustomCard extends LitElement {
  static properties = {
    label: { type: String },
    suit: { type: String },
    value: { type: String },
    checked: { type: Boolean },
  };

  onKeyUp(e) {
    if (e.key === 'Escape') {
      this.blur();
    }
  }

  handleChange(ev) {
    this.checked = ev.target.checked;
    const innerEv = new CustomEvent('cardselected', {
      ...ev,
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

  render() {
    return html`
      <input
        @change=${this.handleChange}
        type="checkbox"
        id="${this.id}-${this.value}"
        .value=${this.value}
      />
      <label
        title="${this.label} of ${this.suit}"
        class="suit-${this.suit}"
        for="${this.id}-${this.value}"
        @mouseleave=${this.handleMouseLeave}
        >${this.label}</label
      >
    `;
  }
}

export default CustomCard;
