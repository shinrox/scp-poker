// Mock @lit/localize so jokers/vouchers can be tested without the full Lit runtime
import { vi } from 'vitest';

vi.mock('@lit/localize', () => ({
  msg: val =>
    typeof val === 'string' ? val : (val?.strings?.join('') ?? String(val)),
  str: (strings, ...values) => ({ strings, values, strTag: true }),
  updateWhenLocaleChanges: () => {},
  configureLocalization: () => ({
    getLocale: () => 'en',
    setLocale: async () => {},
  }),
}));
