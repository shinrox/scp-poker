import { canTransition } from '../state/index.js';
import { sellItem } from './ShopController.js';

export function createGameServices({
  state,
  modifierContext,
  subscribers,
  lifecycleListeners,
  croupier,
}) {
  const getClonedStore = () => ({
    game: { ...state.game },
    player: { ...state.player },
    table: { ...state.table },
    croupier: { ...state.croupier },
    score: { ...state.score },
    ui: { ...state.ui },
  });

  const notify = () => {
    const snapshot = getClonedStore();
    subscribers.forEach(callback => callback(snapshot));
  };

  const emit = (event, detail) => {
    lifecycleListeners[event]?.forEach(handler => handler(detail));
  };

  const setPhase = nextPhase => {
    const { game } = state;
    if (!canTransition(game.phase, nextPhase)) {
      // eslint-disable-next-line no-console
      console.warn(
        `[GameStore] Invalid phase transition: ${game.phase} -> ${nextPhase}`,
      );
      return false;
    }
    game.phase = nextPhase;
    return true;
  };

  const applyModifierAction = (action, data) => {
    if (action === 'update') {
      const { base, data: update } = data;
      Object.assign(state[base], update);
      return;
    }
    if (action === 'updateCards') {
      croupier.increaseCardChips(data.validCards, data.chips);
      return;
    }
    if (action === 'handleSell') {
      sellItem(
        {
          playerState: state.player,
          modifierContext,
          notify,
          applyModifierAction,
        },
        data.detail ?? data,
      );
    }
  };

  return {
    getClonedStore,
    notify,
    emit,
    setPhase,
    applyModifierAction,
  };
}
