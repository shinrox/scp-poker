import { HandUpgradeVoucher } from './hand-upgrade.js';
import { DiscardUpgradeVoucher } from './discard-upgrade.js';

export const vouchers = [
  new HandUpgradeVoucher({}),
  new DiscardUpgradeVoucher({}),
];
