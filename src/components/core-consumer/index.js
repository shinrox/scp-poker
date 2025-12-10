import { ContextConsumer } from '@lit/context';
import { LitElement } from 'lit';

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
class CoreConsumer extends LitElement {
  registeredConsumers = {
    game: getConsumer('game', gameContext),
    player: getConsumer('player', playerContext),
    table: getConsumer('table', tableContext),
    croupier: getConsumer('croupier', croupierContext),
    score: getConsumer('score', scoreContext),
    ui: getConsumer('ui', uiContext),
  };

  registerConsumer(name, context) {
    this.registeredConsumers[name] = getConsumer(name, context);
  }

  adoptConsumer(name) {
    const { consumer, propertie, context } = this.registeredConsumers[name];

    if (!this.registeredConsumers[name]) {
      return;
    }

    this[propertie] = null;
    this[consumer] = new ContextConsumer(this, {
      context,
      subscribe: true,
      callback: value => {
        if (value !== this[propertie]) {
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
