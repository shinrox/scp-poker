import { PDS } from 'pure-ds';
import { html, LitElement } from 'lit';

const styles = PDS.createStylesheet(`
  :host {
    display: block;

    label {
      display: flex;
      justify-content: center;
      align-items: center;
      will-change: transform, box-shadow;
      transition: box-shadow 0.2s ease-in-out, transform  0.2s ease-in-out;
      transform-origin: center;
      aspect-ratio: 5 / 7;
      width: 70px;
    }
  }

  input[type="checkbox"] {
    opacity: 0;
    position: absolute;
  }

  label {
    width: 100%;
    height: 100%;
    display: flex;
    border: var(--border-width-thin) solid var(--color-primary-500);
    border-radius: var(--radius-sm);
    cursor: pointer;
    margin: 0;
    padding: 0;

    &.naipe-h,
    &.naipe-d {
      color: var(--color-danger-400);
      border-color: var(--color-danger-400);
    }
  }

  @media (hover: hover) {
    input[type="checkbox"]:hover + label,
    input[type="checkbox"]:focus + label {
      border-style: dotted;
      box-shadow: var(--shadow-xl) !important;
      transform: translate3d(0, -20px, 0) scale(1.1);

      input[type="checkbox"]:checked:hover + label,
      input[type="checkbox"]:checked:focus + label {
        border-width: var(--border-width-thick);
        transform: translate3d(0, -40px, 0) scale(1.1);
      }
    }

  }

  input[type="checkbox"]:checked + label {
    border-width: var(--border-width-thick);
    box-shadow: var(--shadow-xl);
    transform: translate3d(0, -40px, 0) scale(1.1);
  }
`);

export class CustomCard extends LitElement {
  static properties = {
    card: { type: String },
    naipe: { type: String },
  };

  async connectedCallback() {
    super.connectedCallback();

    await PDS.adoptLayers(
      this.shadowRoot,
      ['tokens', 'primitives', 'utilities'],
      [styles],
    );
  }

  disconnectedCallback() {
    super.disconnectedCallback();
  }

  render() {
    return html`
      <input type="checkbox" id="test-${this.card}" />
      <label class="naipe-${this.naipe}" for="test-${this.card}"
        >${this.card}</label
      >
    `;
  }
}

export default CustomCard;
