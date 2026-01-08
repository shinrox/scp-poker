import { MaxHandUpgrade } from './max-hand-upgrade.js';
import { DiscardUpgrade } from './discard-upgrade.js';
import { HandUpgrade } from './hand-upgrade.js';
import { HandSizeUpgrade } from './hand-size-upgrade.js';
import { ShopDiscount } from './shop-discount.js';
import { ShopItemsUpgrade } from './shop-items-upgrade.js';
import { MaxPlayingHandUpgrade } from './max-playing-hand-upgrade.js';

import { getPayoutTable } from '../state/index.js';

export const getHandVouchers = () => {
  const payoutTable = getPayoutTable();
  const hands = Object.values(payoutTable);
  const result = [];

  hands.forEach((hand, i) => {
    result.push(
      new HandUpgrade({
        ...hand,
        rank: i,
      }),
    );
  });

  return result;
};

export const createVouchers = () => [
  new MaxHandUpgrade({}),
  new MaxPlayingHandUpgrade({}),
  new DiscardUpgrade({}),
  new ShopDiscount({}),
  new ShopItemsUpgrade({}),
  new HandSizeUpgrade({}),
  ...getHandVouchers(),
];
