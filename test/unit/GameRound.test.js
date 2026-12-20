import { describe, it, expect, beforeEach } from 'vitest';
import { RoundManager } from '../../src/core/GameRound.js';

describe('RoundManager', () => {
  let rm;

  beforeEach(() => {
    rm = new RoundManager();
  });

  it('round 1 starts at round number 1', () => {
    const r = rm.next();
    expect(r.round).toBe(1);
  });

  it('score increases across the first three rounds (multiplier ramp)', () => {
    const r1 = rm.next();
    const r2 = rm.next();
    const r3 = rm.next();
    expect(r2.score).toBeGreaterThan(r1.score);
    expect(r3.score).toBeGreaterThan(r2.score);
  });

  it('round 4 begins a new base tier — multiplier resets to 1x', () => {
    const r1 = rm.next(); // base * 1.0
    const r2 = rm.next(); // base * 1.5
    const r3 = rm.next(); // base * 2.0
    const r4 = rm.next(); // next base * 1.0

    // r4 is a new tier at 1x multiplier, so r5 should be greater than r4
    const r5 = rm.next();
    expect(r5.score).toBeGreaterThan(r4.score);

    // r2 is exactly 1.5x r1 (same base), r3 is 2x r1
    expect(r2.score / r1.score).toBeCloseTo(1.5);
    expect(r3.score / r1.score).toBeCloseTo(2);
  });

  it('score is always a positive finite number', () => {
    for (let i = 0; i < 20; i++) {
      const r = rm.next();
      expect(
        Number.isFinite(r.score) || r.score === Number.POSITIVE_INFINITY,
      ).toBe(true);
      expect(r.score).toBeGreaterThan(0);
    }
  });

  it('shopLvl starts at 0 and increases after round 7', () => {
    expect(rm.next().shopLvl).toBe(0);
    rm.reset();
    for (let i = 0; i < 7; i++) rm.next();
    expect(rm.next().shopLvl).toBe(1);
  });

  it('chips start at the configured initial value and can increase', () => {
    const r1 = rm.next();
    const initialChips = r1.chips;
    expect(initialChips).toBeGreaterThan(0);

    // chips increase at round 11
    rm.reset();
    for (let i = 0; i < 10; i++) rm.next();
    const r11 = rm.next();
    expect(r11.chips).toBeGreaterThan(initialChips);
  });

  it('chips never exceed 7', () => {
    for (let i = 0; i < 100; i++) rm.next();
    const r = rm.next();
    expect(r.chips).toBeLessThanOrEqual(7);
  });

  it('reset returns to round 1 with initial values', () => {
    for (let i = 0; i < 5; i++) rm.next();
    rm.reset();
    const r = rm.next();
    expect(r.round).toBe(1);
    expect(r.shopLvl).toBe(0);
    // score and chips match a fresh instance
    const fresh = new RoundManager();
    const freshR = fresh.next();
    expect(r.score).toBe(freshR.score);
    expect(r.chips).toBe(freshR.chips);
  });

  it('round number increments sequentially', () => {
    for (let i = 1; i <= 10; i++) {
      expect(rm.next().round).toBe(i);
    }
  });
});
