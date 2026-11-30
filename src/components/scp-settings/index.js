import { PDS } from '@pure-ds/core';
import { html } from 'lit';
import { msg } from '@lit/localize';
import { keyed } from 'lit/directives/keyed.js';
import { getLocale } from '../../core/locale.js';

import CoreConsumer from '../core-consumer/index.js';
import { settingsStyles } from './styles.js';
import { allLocales } from '../../generated/locale-codes.js';

const LOCALE_LABELS = {
  en: 'English',
  'pt-BR': 'Português (BR)',
};

class SCPSettings extends CoreConsumer {
  constructor() {
    super();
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
                <option value=${locale} ?selected=${locale === this.activeLocale}>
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
      </div>
    `;
  }
}

export default SCPSettings;
customElements.define('scp-settings', SCPSettings);
