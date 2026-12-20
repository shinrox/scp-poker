import { describe, it, expect, beforeEach } from 'vitest';
import { ShopManager, filterValidItems } from '../../src/core/Shop.js';

describe('filterValidItems', () => {
  const items = [
    { quality: 0, sold: false, uuid: '1' },
    { quality: 1, sold: false, uuid: '2' },
    { quality: 2, sold: false, uuid: '3' },
    { quality: 0, sold: true, uuid: '4' },
  ];

  it('filters by shopLvl — only quality <= shopLvl', () => {
    const result = filterValidItems([...items], 1, 10);
    const uuids = result.map(i => i.uuid);
    expect(uuids).not.toContain('3');
    expect(uuids).not.toContain('4');
  });

  it('excludes sold items', () => {
    const result = filterValidItems([...items], 2, 10);
    expect(result.map(i => i.uuid)).not.toContain('4');
  });

  it('returns at most count items', () => {
    const result = filterValidItems([...items], 2, 2);
    expect(result.length).toBeLessThanOrEqual(2);
  });
});

describe('ShopManager', () => {
  let shop;

  beforeEach(() => {
    shop = new ShopManager();
  });

  it('getJokers returns at most maxShopJokers items', () => {
    const jokers = shop.getJokers({ maxShopJokers: 2, shopLvl: 0 });
    expect(jokers.length).toBeLessThanOrEqual(2);
  });

  it('getVouchers returns at most maxShopVouchers items', () => {
    const vouchers = shop.getVouchers({ maxShopVouchers: 1, shopLvl: 0 });
    expect(vouchers.length).toBeLessThanOrEqual(1);
  });

  it('reset replenishes the pool', () => {
    // drain jokers
    for (let i = 0; i < 50; i++)
      shop.getJokers({ maxShopJokers: 2, shopLvl: 2 });
    shop.reset();
    const jokers = shop.getJokers({ maxShopJokers: 2, shopLvl: 0 });
    expect(jokers.length).toBeGreaterThan(0);
  });

  it('items have required fields', () => {
    const jokers = shop.getJokers({ maxShopJokers: 2, shopLvl: 0 });
    jokers.forEach(j => {
      expect(j).toHaveProperty('uuid');
      expect(j).toHaveProperty('price');
    });
  });
});
