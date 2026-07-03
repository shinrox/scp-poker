/**
 * ModifierDispatcher — handles dispatching lifecycle hooks to jokers/vouchers
 * and applying their returned state updates.
 *
 * Extracted from GameStore.handleActions() so the store isn't the only place
 * this logic lives, and so it can be tested independently.
 */

/**
 * Calls a named hook on each modifier in the list, collects the results,
 * and applies any returned state deltas via the provided `apply` callback.
 *
 * Hook methods may return:
 *   null | undefined  — no update
 *   { action, ...data } — the `action` key names a method on the store/applier
 *
 * @param {string} hookName - lifecycle method name (e.g. 'onEvaluated', 'onRoundEnd')
 * @param {object[]} modifiers - array of joker/voucher instances
 * @param {object} context - current store state snapshot passed to each hook
 * @param {(action: string, data: object) => void} apply - callback that applies a returned action
 * @returns {object[]} list of applied action data objects (for logging / UI)
 */
export function dispatchModifiers(hookName, modifiers, context, apply) {
  const executedActions = [];

  modifiers.forEach(modifier => {
    const hook = modifier[hookName];
    if (typeof hook !== 'function') {
      return;
    }

    const result = hook.call(modifier, context);

    if (result) {
      const { action, ...data } = result;
      if (action && typeof apply === 'function') {
        executedActions.push(data);
        apply(action, data);
      }
    }
  });

  return executedActions;
}
