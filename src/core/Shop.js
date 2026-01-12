import { createJokers } from './jokers/index.js';
import { createVouchers } from './vouchers/index.js';
import { getRandom } from './utils/index.js';

const pool = {
  jokers: createJokers(),
  vouchers: createVouchers(),
};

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

  return filterValidItems(pool.jokers, shopLvl, maxShopJokers);
};

export const getVouchers = game => {
  const { maxShopVouchers = 1, shopLvl = 0 } = game;

  return filterValidItems(pool.vouchers, shopLvl, maxShopVouchers);
};

export const resetShopItems = () => {
  pool.jokers = createJokers();
  pool.vouchers = createVouchers();
};
