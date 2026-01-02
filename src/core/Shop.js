import { jokers } from './jokers/index.js';
import { vouchers } from './vouchers/index.js';
import { getRandom } from './utils/index.js';

const getRandomItems = (list, count) => {
  if (list.length - count <= -1) {
    return list;
  }

  const result = [];

  for (let i = 0; i < count; i += 1) {
    const idx = getRandom({ max: list.length - 1 });
    const [item] = list.splice(idx, 1);
    result.push(item);
  }

  return result;
};

export const filterValidItems = (items, shopLvl, count) => {
  const filtered = items.filter(item => !item.sold && item.quality <= shopLvl);

  return getRandomItems(filtered, count);
};

export const getJokers = game => {
  const { maxShopJokers = 2, shopLvl = 0 } = game;

  return filterValidItems(jokers, shopLvl, maxShopJokers);
};

export const getVouchers = game => {
  const { maxShopVouchers = 1, shopLvl = 0 } = game;

  return filterValidItems(vouchers, shopLvl, maxShopVouchers);
};
