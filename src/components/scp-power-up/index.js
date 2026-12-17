import { LitElement, html, css, nothing } from 'lit';
import { msg, updateWhenLocaleChanges } from '@lit/localize';
import { PDS } from '@pure-ds/core';
import { ICONS_SPRITE } from '../../core/utils/paths.js';


const styles = PDS.createStylesheet(css`
  :host {
    display: inline-flex;
    transition: color 0.3s ease;
    align-items: center;
    justify-content: space-between;
    font-size: 0.8rem;
    gap: var(--spacing-1);

    .power__value {
      font-weight: var(--font-weight-bold);
    }

    .power__label {
      font-weight: var(--font-weight-medium);
      font-size: 0.75rem;
    }
  }

  :host([type='mult']) {
    .power__value {
      color: var(--color-mult);
    }
  }

  :host([type='chips']) {
    .power__value {
      color: var(--color-chips);
    }
  }
`);

export class SCPCounter extends LitElement {
  static properties = {
    type: { type: String, reflect: true },
    showIcon: { type: Boolean, attribute: 'show-icon' },
    showLabel: { type: Boolean, attribute: 'show-label' },
    iconRotate: { type: String, attribute: 'icon-rotate' },
    value: { type: String },
    iconSize: { type: String, attribute: 'icon-size' },
  };

  _icons = {
    chips: 'poker-chip',
    hand: 'hand',
    cash: 'coins',
    discard: 'trash-simple',
    card: 'card-stack',
    price: 'coin-vertical',
    joker: 'jester-hat',
  };

  _labels = {
    chips: 'chips',
    mult: 'mult',
  };

  async connectedCallback() {
    super.connectedCallback();
    updateWhenLocaleChanges(this);

    await PDS.adoptLayers(
      this.shadowRoot,
      ['tokens', 'primitives', 'components', 'utilities'],
      [styles],
    );
  }

  getIcon() {
    if (!this.showIcon) {
      return nothing;
    }

    const icon = this._icons[this.type];
    const iconSize = this.iconSize || 'sm';

    if (icon) {
      return html`<scp-icon
        class="power__icon"
        sprite="${ICONS_SPRITE}"
        rotate=${this.iconRotate}
        icon=${icon}
        size=${iconSize}
      ></scp-icon>`;
    }

    return nothing;
  }

  getLabel() {
    if (!this.showLabel) {
      return nothing;
    }

    const labels = {
      chips: msg('chips'),
      mult: msg('mult'),
    };
    const label = labels[this.type];

    if (label) {
      return html`<span class="power__label">${label}</span>`;
    }

    return nothing;
  }

  render() {
    return html`${this.getIcon()}
      <span class="power__value">${this.value}</span> ${this.getLabel()}`;
  }
}

export default SCPCounter;
customElements.define('scp-power-up', SCPCounter);
