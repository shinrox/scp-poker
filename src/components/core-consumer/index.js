import { ContextConsumer } from '@lit/context';
import { LitElement } from 'lit';
import { updateWhenLocaleChanges } from '@lit/localize';

import {
  gameContext,
  playerContext,
  tableContext,
  croupierContext,
  scoreContext,
  uiContext,
} from '../../core/context.js';

const getConsumer = (name, context) => ({
  context,
  propertie: name,
  consumer: `_${name}Consumer`,
});

/**
 * Performs a shallow equality check between two plain objects.
 * Returns true if all own enumerable keys are strictly equal.
 * Used to skip requestUpdate() when context values haven't meaningfully changed.
 */
function shallowEqual(a, b) {
  if (a === b) return true;
  if (!a || !b) return false;

  const keysA = Object.keys(a);
  const keysB = Object.keys(b);

  if (keysA.length !== keysB.length) return false;

  for (const key of keysA) {
    if (a[key] !== b[key]) return false;
  }

  return true;
}

class CoreConsumer extends LitElement {
  registeredConsumers = {
    game: getConsumer('game', gameContext),
    player: getConsumer('player', playerContext),
    table: getConsumer('table', tableContext),
    croupier: getConsumer('croupier', croupierContext),
    score: getConsumer('score', scoreContext),
    ui: getConsumer('ui', uiContext),
  };

  constructor() {
    super();
    updateWhenLocaleChanges(this);
  }

  registerConsumer(name, context) {
    this.registeredConsumers[name] = getConsumer(name, context);
  }

  adoptConsumer(name) {
    const entry = this.registeredConsumers[name];

    if (!entry) {
      return;
    }

    const { consumer, propertie, context } = entry;

    this[propertie] = null;
    this[consumer] = new ContextConsumer(this, {
      context,
      subscribe: true,
      callback: value => {
        // Previously the store always spread a new object ({ ...state }),
        // so the reference was always new — every consumer re-rendered on every
        // notify() regardless of what changed.
        // Shallow equality lets us skip the update when nothing actually changed.
        if (!shallowEqual(value, this[propertie])) {
          this[propertie] = value;
          this.requestUpdate();
        }
      },
    });
  }

  adoptConsumers(consumers = []) {
    consumers.forEach(consumer => this.adoptConsumer(consumer));
  }

  adoptAllConsumers() {
    this.adoptConsumers(Object.keys(this.registeredConsumers));
  }
}

export default CoreConsumer;
