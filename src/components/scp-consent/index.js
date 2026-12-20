import { PDS } from '@pure-ds/core';
import { LitElement, html, css } from 'lit';
import { msg, updateWhenLocaleChanges } from '@lit/localize';
import { CONSENT } from '../../core/tracking/index.js';

const styles = PDS.createStylesheet(css`
  :host {
    display: block;
    position: fixed;
    bottom: var(--spacing-2);
    right: var(--spacing-2);
    border: var(--border-width-thin) solid var(--scp-color-border);
    border-radius: var(--radius-sm);

    p {
      margin: 0;
    }

    a {
      line-height: 1.5;
    }
  }
`);

class SCPConsent extends LitElement {
  async connectedCallback() {
    super.connectedCallback();
    updateWhenLocaleChanges(this);
    await PDS.adoptLayers(
      this.shadowRoot,
      ['tokens', 'primitives', 'components', 'utilities'],
      [styles],
    );
  }

  dispatchConsent(type) {
    this.dispatchEvent(new CustomEvent('saveconsent', { detail: { type } }));
  }

  denyCookies() {
    this.dispatchConsent(CONSENT.denied);
  }

  allowCookies() {
    this.dispatchConsent(CONSENT.granted);
  }

  _openInfo(e) {
    e.preventDefault();
    this.dispatchEvent(
      new CustomEvent('showmodal', {
        bubbles: true,
        composed: true,
        detail: { modal: 'help', tab: 'info' },
      }),
    );
  }

  render() {
    return html`
      <div class="consent card surface-overlay flex flex-col gap-sm">
        <p>
          <small>${msg('This site use cookies for usage improvements')}</small>
        </p>

        <div class="consent__links flex justify-around">
          <a href="#" @click=${this._openInfo}
            ><small>${msg('license')}</small></a
          >
          <a href="#" @click=${this._openInfo}
            ><small>${msg('privacy')}</small></a
          >
          <a href="#" @click=${this._openInfo}
            ><small>${msg('terms of use')}</small></a
          >
        </div>

        <div class="btn-group flex justify-around">
          <button class="btn-outline btn-sm" @click=${this.denyCookies}>
            ${msg('deny')}
          </button>
          <button class="btn-primary btn-sm" @click=${this.allowCookies}>
            ${msg('allow')}
          </button>
        </div>
      </div>
    `;
  }
}

export default SCPConsent;
customElements.define('scp-consent', SCPConsent);
