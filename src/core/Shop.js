import { createJokers } from './jokers/index.js';
import { createVouchers } from './vouchers/index.js';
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
  const filtered = items.filter(
    item => !item.sold && !item.fusionOnly && item.quality <= shopLvl,
  );
  return getRandomItems(filtered, count);
};

/**
 * ShopManager owns its own joker/voucher pool per game instance.
 * Eliminates the previous module-level mutable singleton pool, which meant
 * items were permanently consumed across resets unless resetShopItems() was
 * manually called at exactly the right time.
 */
export class ShopManager {
  _jokers;

  _vouchers;

  constructor() {
    this._jokers = createJokers();
    this._vouchers = createVouchers();
  }

  /**
   * Rebuilds the full item pool — call on game reset.
   */
  reset() {
    this._jokers = createJokers();
    this._vouchers = createVouchers();
  }

  /**
   * Returns a random selection of available jokers for the current shop level.
   * @param {{ maxShopJokers?: number, shopLvl?: number }} game
   */
  getJokers(game) {
    const { maxShopJokers = 2, shopLvl = 0 } = game;
    return filterValidItems(this._jokers, shopLvl, maxShopJokers);
  }

  /**
   * Returns a random selection of available vouchers for the current shop level.
   * @param {{ maxShopVouchers?: number, shopLvl?: number }} game
   */
  getVouchers(game) {
    const { maxShopVouchers = 1, shopLvl = 0 } = game;
    return filterValidItems(this._vouchers, shopLvl, maxShopVouchers);
  }
}


