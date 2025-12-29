import { PDS } from '@pure-ds/core';
import { html, LitElement } from 'lit';
import { classMap } from 'lit/directives/class-map.js';

import { styles } from './styles.js';

export class SCPCard extends LitElement {
  static properties = {
    label: { type: String },
    suit: { type: String },
    value: { type: String },
    chips: { type: Number },
    phase: { type: String, attribute: true },
    checked: { type: Boolean },
    placeholder: { type: Boolean },
    disabled: { type: Boolean },
    icon: { type: Boolean },
    lvl: { type: String },
    cardWidth: { type: String, attribute: 'card-width' },
    static: { type: Boolean },
    cardX: { type: String, attribute: 'card-x' },
    cardY: { type: String, attribute: 'card-y' },
    scoring: { type: Boolean, attribute: true },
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

  scoreAnimationEnd(ev) {
    this.dispatchEvent(
      new CustomEvent('scoreanimationend', {
        ...ev,
        composed: true,
        bubbles: true,
        detail: {
          target: ev.currentTarget,
        },
      }),
    );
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

  renderCardInfo() {
    return html`
      <div
        class="scp-card__info surface-overlay ${this.phase}"
        @transitionend=${this.scoreAnimationEnd}
      >
        <div>
          <pds-icon
            sprite="/src/icons/scp-icons.svg"
            icon="poker-chip-fill"
            size="1rem"
          ></pds-icon>
          +${this.chips}
        </div>
      </div>
    `;
  }

  render() {
    this.style.setProperty('--scp-card-x', this.cardX);
    this.style.setProperty('--scp-card-y', this.cardY);

    const labelClasses = {
      placeholder: this.placeholder,
      static: this.static,
      icon: this.icon,
      [`suit-${this.suit}`]: true,
      [this.phase]: true,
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
        class="surface-overlay ${classMap(labelClasses)}"
        for="${this.id}-${this.value}"
        @mouseleave=${this.handleMouseLeave}
      >
        ${this.renderCardInfo()} ${this.renderLabel()}

        <span class="scp__card-lvl">lvl. ${this.lvl}</span>
      </label>
    `;
  }
}

export default SCPCard;
