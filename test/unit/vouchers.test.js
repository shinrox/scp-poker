import { describe, it, expect } from 'vitest';
import { MaxHandUpgrade } from '../../src/core/vouchers/max-hand-upgrade.js';
import { DiscardUpgrade } from '../../src/core/vouchers/discard-upgrade.js';
import { HandSizeUpgrade } from '../../src/core/vouchers/hand-size-upgrade.js';
import { MaxPlayingHandUpgrade } from '../../src/core/vouchers/max-playing-hand-upgrade.js';
import { ShopDiscount } from '../../src/core/vouchers/shop-discount.js';
import { ShopItemsUpgrade } from '../../src/core/vouchers/shop-items-upgrade.js';

const gameCtx = (overrides = {}) => ({
  game: {
    maxHands: 1,
    maxDiscards: 4,
    maxHandSize: 7,
    maxPlayingHand: 7,
    maxShopJokers: 2,
    ...overrides,
  },
  table: {},
  player: {},
});

describe('MaxHandUpgrade', () => {
  it('increases maxHands by 1', () => {
    const v = new MaxHandUpgrade();
    const result = v.onBuy(gameCtx());
    expect(result.data.maxHands).toBe(2);
  });

  it('marks as sold after buy', () => {
    const v = new MaxHandUpgrade();
    v.onBuy(gameCtx());
    expect(v.sold).toBe(true);
  });
});

describe('DiscardUpgrade', () => {
  it('increases maxDiscards by 1', () => {
    const v = new DiscardUpgrade();
    const result = v.onBuy(gameCtx());
    expect(result.data.maxDiscards).toBe(5);
  });
});

describe('HandSizeUpgrade', () => {
  it('increases maxHandSize by 1', () => {
    const v = new HandSizeUpgrade();
    const result = v.onBuy(gameCtx());
    expect(result.data.maxHandSize).toBe(8);
  });
});

describe('MaxPlayingHandUpgrade', () => {
  it('increases maxPlayingHand by 1', () => {
    const v = new MaxPlayingHandUpgrade();
    const result = v.onBuy(gameCtx());
    expect(result.data.maxPlayingHand).toBe(8);
  });
});

describe('ShopDiscount', () => {
  it('sets priceRatio to 0.8', () => {
    const v = new ShopDiscount();
    const result = v.onBuy(gameCtx());
    expect(result.data.priceRatio).toBe(0.8);
  });
});

describe('ShopItemsUpgrade', () => {
  it('increases maxShopJokers by 1', () => {
    const v = new ShopItemsUpgrade();
    const result = v.onBuy(gameCtx());
    expect(result.data.maxShopJokers).toBe(3);
  });
});
