import { describe, it, expect } from 'vitest';
import { getRandom, getRandoms } from '../../src/core/utils/index.js';

describe('getRandom', () => {
  it('returns a number within [min, max]', () => {
    for (let i = 0; i < 100; i++) {
      const n = getRandom({ min: 3, max: 7 });
      expect(n).toBeGreaterThanOrEqual(3);
      expect(n).toBeLessThanOrEqual(7);
    }
  });

  it('defaults min to 0', () => {
    for (let i = 0; i < 50; i++) {
      const n = getRandom({ max: 5 });
      expect(n).toBeGreaterThanOrEqual(0);
    }
  });

  it('returns exactly min when min === max', () => {
    expect(getRandom({ min: 4, max: 4 })).toBe(4);
  });
});

describe('getRandoms', () => {
  it('returns count unique numbers', () => {
    const nums = getRandoms({ count: 5, min: 0, max: 20 });
    expect(nums).toHaveLength(5);
    expect(new Set(nums).size).toBe(5);
  });

  it('returns empty array when count > range', () => {
    const nums = getRandoms({ count: 10, min: 0, max: 5 });
    expect(nums).toEqual([]);
  });

  it('all values within [min, max]', () => {
    const nums = getRandoms({ count: 5, min: 10, max: 20 });
    nums.forEach(n => {
      expect(n).toBeGreaterThanOrEqual(10);
      expect(n).toBeLessThanOrEqual(20);
    });
  });
});
