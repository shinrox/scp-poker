import { jokers } from './jokers/index.js';
import { vouchers } from './vouchers/index.js';
import { getRandom } from './utils/index.js';

console.log(jokers, vouchers);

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

export const getJokers = game => {
  const { maxShopJokers = 2, maxShopQuality = 0 } = game;

  const filtered = jokers.filter(
    item => !item.sold && item.quality <= maxShopQuality,
  );
  return getRandomItems(filtered, maxShopJokers);
};

export const getVouchers = game => {
  const { maxShopVouchers = 1, maxShopQuality = 0 } = game;

  const filtered = vouchers.filter(
    item => !item.sold && item.quality <= maxShopQuality,
  );

  return getRandomItems(filtered, maxShopVouchers);
};
