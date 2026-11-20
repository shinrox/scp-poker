import { configureLocalization } from '@lit/localize';
import { PDS } from '@pure-ds/core';
import { sourceLocale, targetLocales } from '../generated/locale-codes.js';
import * as ptBR from '../generated/locales/pt-BR.js';

const localeModules = new Map([['pt-BR', ptBR]]);

// PDS component translations keyed by locale.
// Add any string rendered by a PDS component (e.g. pds-theme labels) here.
const pdsMessages = {
  'pt-BR': {
    System: 'Sistema',
    Light: 'Claro',
    Dark: 'Escuro',
  },
};

const { getLocale, setLocale: _setLocale } = configureLocalization({
  sourceLocale,
  targetLocales,
  loadLocale: locale => Promise.resolve(localeModules.get(locale)),
});

export { getLocale };

export async function setLocale(locale) {
  await _setLocale(locale);
  PDS.configureLocalization({
    locale,
    messages: pdsMessages[locale] || {},
  });
}
