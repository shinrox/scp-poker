import { describe, it, expect, beforeEach } from 'vitest';
import { ChipsJoker } from '../../src/core/jokers/chips.js';
import { MultJoker } from '../../src/core/jokers/multiplier.js';
import { NoDiscardsJoker } from '../../src/core/jokers/no-discards.js';
import { SelfDestructableJoker } from '../../src/core/jokers/self-destructable.js';
import { CashJoker } from '../../src/core/jokers/cash.js';
import { FaceJoker } from '../../src/core/jokers/face-cards.js';

const baseContext = () => ({
  game: { maxDiscards: 4 },
  player: { discards: 0, discardsLeft: 4, chips: 20 },
  table: { currentChips: 0, currentMult: 0, hand: [] },
});

describe('ChipsJoker', () => {
  it('adds chips based on remaining discards', () => {
    const joker = new ChipsJoker();
    const ctx = baseContext();
    ctx.player.discards = 1; // 3 left
    const result = joker.onEvaluated(ctx);
    expect(result.data.currentChips).toBe(90); // 30 * 3
  });

  it('does not score when no discards remain', () => {
    const joker = new ChipsJoker();
    const ctx = baseContext();
    ctx.player.discards = 4;
    joker.onEvaluated(ctx);
    expect(joker.scoring).toBe(false);
  });
});

describe('MultJoker', () => {
  it('always adds +4 mult', () => {
    const joker = new MultJoker();
    const ctx = baseContext();
    const result = joker.onEvaluated(ctx);
    expect(result.data.currentMult).toBe(4);
    expect(joker.scoring).toBe(true);
  });
});

describe('NoDiscardsJoker', () => {
  it('scores when 0 discards left', () => {
    const joker = new NoDiscardsJoker();
    const ctx = baseContext();
    ctx.player.discardsLeft = 0;
    const result = joker.onEvaluated(ctx);
    expect(result.data.currentMult).toBe(10);
    expect(joker.scoring).toBe(true);
  });

  it('does not score when discards remain', () => {
    const joker = new NoDiscardsJoker();
    const ctx = baseContext();
    ctx.player.discardsLeft = 2;
    joker.onEvaluated(ctx);
    expect(joker.scoring).toBe(false);
  });
});

describe('SelfDestructableJoker', () => {
  it('starts at growth 25', () => {
    const joker = new SelfDestructableJoker();
    expect(joker.growth).toBe(25);
  });

  it('reduces growth by 5 each round', () => {
    const joker = new SelfDestructableJoker();
    joker.onRoundEnd();
    expect(joker.growth).toBe(20);
  });

  it('returns handleSell action when growth reaches 0', () => {
    const joker = new SelfDestructableJoker();
    for (let i = 0; i < 4; i++) joker.onRoundEnd();
    const result = joker.onRoundEnd();
    expect(result.action).toBe('handleSell');
    expect(result.detail.type).toBe('jokers');
  });

  it('resets growth to 25 on sell', () => {
    const joker = new SelfDestructableJoker();
    joker.onRoundEnd(); // growth = 20
    joker.onSell();
    expect(joker.growth).toBe(25);
  });

  it('scoring is true when growth > 0', () => {
    const joker = new SelfDestructableJoker();
    const ctx = baseContext();
    joker.onEvaluated(ctx);
    expect(joker.scoring).toBe(true);
  });
});

describe('CashJoker', () => {
  it('adds mult based on chips / cashRatio', () => {
    const joker = new CashJoker();
    const ctx = baseContext();
    ctx.player.chips = 20; // floor(20/5)=4, bonus=2*4=8
    const result = joker.onEvaluated(ctx);
    expect(result.data.currentMult).toBe(8);
  });

  it('does not score when chips < cashRatio', () => {
    const joker = new CashJoker();
    const ctx = baseContext();
    ctx.player.chips = 4;
    joker.onEvaluated(ctx);
    expect(joker.scoring).toBe(false);
  });
});

describe('FaceJoker', () => {
  it('adds mult for each scoring face card (order > 8)', () => {
    const joker = new FaceJoker();
    const ctx = baseContext();
    ctx.table.hand = [
      { scoring: true, order: 9 },  // J → face
      { scoring: true, order: 10 }, // Q → face
      { scoring: true, order: 5 },  // non-face
    ];
    const result = joker.onEvaluated(ctx);
    expect(result.data.currentMult).toBe(6); // 3 * 2
  });

  it('does not score when no face cards played', () => {
    const joker = new FaceJoker();
    const ctx = baseContext();
    ctx.table.hand = [{ scoring: true, order: 3 }];
    joker.onEvaluated(ctx);
    expect(joker.scoring).toBe(false);
  });
});
