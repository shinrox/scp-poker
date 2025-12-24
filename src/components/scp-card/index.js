import { PDS } from '@pure-ds/core';
import { html, LitElement } from 'lit';
import { classMap } from 'lit/directives/class-map.js';

import { styles } from './styles.js';

export class SCPCard extends LitElement {
  static properties = {
    label: { type: String },
    suit: { type: String },
    value: { type: String },
    phase: { type: String, attribute: true },
    checked: { type: Boolean },
    cover: { type: Boolean, attribute: true },
    placeholder: { type: Boolean },
    disabled: { type: Boolean },
    icon: { type: Boolean },
    cardWidth: { type: String, attribute: 'card-width' },
    static: { type: Boolean },
    cardX: { type: String, attribute: 'card-x' },
    cardY: { type: String, attribute: 'card-y' },
  };

  constructor() {
    super();
    this.cardWidth = '75px';
    this.cardX = '0';
    this.cardY = '0';
    this.phase = '';
  }

  onKeyUp(ev) {
    if (ev.key === 'Escape') {
      this.blur();
      ev.stopPropagation();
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
    if (this.icon) {
      return html`<pds-icon
        size="lg"
        sprite="/src/icons/scp-icons.svg"
        icon="scp"
      ></pds-icon>`;
    }

    return this.label;
  }

  render() {
    this.style.setProperty('--scp-card-width', this.cardWidth);
    this.style.setProperty('--scp-card-x', this.cardX);
    this.style.setProperty('--scp-card-y', this.cardY);

    const labelClasses = {
      placeholder: this.placeholder,
      static: this.static,
      icon: this.icon,
      [`suit-${this.suit}`]: true,
      'surface-overlay': true,
      [this.phase]: true,
      cover: this.cover,
    };

    return html`
      <input
        @change=${this.handleChange}
        type="checkbox"
        id="${this.id}-${this.value}"
        .value=${this.value}
        ?checked=${this.checked}
        ?disabled=${this.disabled}
      />
      <label
        class="${classMap(labelClasses)}"
        for="${this.id}-${this.value}"
        @mouseleave=${this.handleMouseLeave}
      >
        ${this.renderLabel()}
      </label>
    `;
  }
}

export default SCPCard;
