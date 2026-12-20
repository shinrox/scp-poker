import { PDS } from '@pure-ds/core';
import { html } from 'lit';
import { msg } from '@lit/localize';
import { keyed } from 'lit/directives/keyed.js';
import { getLocale } from '../../core/locale.js';

import CoreConsumer from '../core-consumer/index.js';
import { settingsStyles } from './styles.js';
import { allLocales } from '../../generated/locale-codes.js';
import {
  CONSENT,
  isConsentGranted,
  saveConsent,
  loadGTM,
  GTM_ID,
} from '../../core/tracking/index.js';

const LOCALE_LABELS = {
  en: 'English',
  'pt-BR': 'Português (BR)',
};

class SCPSettings extends CoreConsumer {
  static properties = {
    _analyticsChanged: { state: true },
    _confirmOpen: { state: true },
  };

  constructor() {
    super();
    this._analyticsChanged = false;
    this._confirmOpen = false;
    this.adoptConsumer('ui');
  }

  async connectedCallback() {
    super.connectedCallback();
    await PDS.adoptLayers(
      this.shadowRoot,
      ['tokens', 'primitives', 'components', 'utilities'],
      [settingsStyles],
    );
  }

  get activeLocale() {
    return this.ui?.locale || 'en';
  }

  _onLocaleChange(ev) {
    this.dispatchEvent(
      new CustomEvent('savesettings', {
        bubbles: true,
        composed: true,
        detail: { locale: ev.target.value },
      }),
    );
  }

  async _onClearData() {
    this._confirmOpen = true;
  }

  _onConfirmClear() {
    this._confirmOpen = false;
    this.dispatchEvent(
      new CustomEvent('cleardata', { bubbles: true, composed: true }),
    );
  }

  _onCancelClear() {
    this._confirmOpen = false;
  }

  _onAnalyticsToggle(ev) {
    const granted = ev.target.checked;
    saveConsent(granted ? CONSENT.granted : CONSENT.denied);
    if (granted) loadGTM(GTM_ID);
    this._analyticsChanged = true;
  }

  render() {
    return html`
      <div class="settings__content">
        <div class="settings__field">
          <label class="settings__label" for="locale-select">
            ${msg('Language')}
          </label>
          <select
            id="locale-select"
            .value=${this.activeLocale}
            @change=${this._onLocaleChange}
          >
            ${allLocales.map(
              locale => html`
                <option
                  value=${locale}
                  ?selected=${locale === this.activeLocale}
                >
                  ${LOCALE_LABELS[locale] || locale}
                </option>
              `,
            )}
          </select>
        </div>

        <div class="settings__field">
          <span class="settings__label">${msg('Theme')}</span>
          ${keyed(getLocale(), html`<pds-theme></pds-theme>`)}
        </div>
        <div class="settings__field settings__field--row">
          <label class="settings__label" for="analytics-toggle">
            ${msg('Usage analytics')}
          </label>
          <input
            id="analytics-toggle"
            type="checkbox"
            .checked=${isConsentGranted()}
            @change=${this._onAnalyticsToggle}
          />
        </div>
        ${this._analyticsChanged
          ? html`
              <p class="settings__hint">
                ${msg('Reload the page to apply tracking changes.')}
              </p>
            `
          : ''}
        <div class="settings__field">
          <button
            class="btn-danger settings__clear"
            type="button"
            @click=${this._onClearData}
          >
            ${msg('Clear saved data')}
          </button>
        </div>
      </div>

      ${this._confirmOpen
        ? html`
            <div
              class="settings__confirm-backdrop"
              role="button"
              tabindex="0"
              @click=${this._onCancelClear}
              @keydown=${this._onCancelClear}
              aria-label=${msg('Cancel clear saved data')}
            >
              <div
                class="settings__confirm"
                role="alertdialog"
                aria-modal="true"
                aria-label=${msg('Clear saved data')}
                @click=${e => e.stopPropagation()}
                @keydown=${e => e.stopPropagation()}
              >
                <p>
                  ${msg(
                    'Clear all saved data? This resets game progress and seen items.',
                  )}
                </p>
                <div class="settings__confirm-actions">
                  <button
                    class="btn-outline"
                    type="button"
                    @click=${this._onCancelClear}
                  >
                    ${msg('Cancel')}
                  </button>
                  <button
                    class="btn-primary"
                    type="button"
                    @click=${this._onConfirmClear}
                  >
                    ${msg('Clear')}
                  </button>
                </div>
              </div>
            </div>
          `
        : ''}
    `;
  }
}

export default SCPSettings;
customElements.define('scp-settings', SCPSettings);
