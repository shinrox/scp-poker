import { describe, it, expect, vi } from 'vitest';
import { dispatchModifiers } from '../../src/core/ModifierDispatcher.js';

describe('dispatchModifiers', () => {
  it('calls the hook on each modifier', () => {
    const hook = vi.fn().mockReturnValue(null);
    const modifiers = [{ onEvaluated: hook }, { onEvaluated: hook }];
    dispatchModifiers('onEvaluated', modifiers, {}, () => {});
    expect(hook).toHaveBeenCalledTimes(2);
  });

  it('skips modifiers without the hook', () => {
    const apply = vi.fn();
    dispatchModifiers('onEvaluated', [{ onRoundEnd: () => {} }], {}, apply);
    expect(apply).not.toHaveBeenCalled();
  });

  it('calls apply with action and data when hook returns result', () => {
    const apply = vi.fn();
    const modifier = {
      onEvaluated: () => ({
        action: 'update',
        base: 'table',
        data: { currentMult: 10 },
      }),
    };
    dispatchModifiers('onEvaluated', [modifier], {}, apply);
    expect(apply).toHaveBeenCalledWith('update', {
      base: 'table',
      data: { currentMult: 10 },
    });
  });

  it('returns list of applied action data', () => {
    const modifier = {
      onEvaluated: () => ({ action: 'update', base: 'table', data: {} }),
    };
    const result = dispatchModifiers('onEvaluated', [modifier], {}, () => {});
    expect(result).toHaveLength(1);
    expect(result[0].base).toBe('table');
  });

  it('passes context to each hook', () => {
    const hook = vi.fn().mockReturnValue(null);
    const ctx = { game: { round: 2 } };
    dispatchModifiers('onEvaluated', [{ onEvaluated: hook }], ctx, () => {});
    expect(hook).toHaveBeenCalledWith(ctx);
  });

  it('returns empty array when no actions fired', () => {
    const result = dispatchModifiers('onEvaluated', [], {}, () => {});
    expect(result).toEqual([]);
  });
});
