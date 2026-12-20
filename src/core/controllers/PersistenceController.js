import { reloadSeen } from '../utils/seenItems.js';

export class PersistenceController {
  constructor({ state, emit }) {
    this.state = state;
    this.emit = emit;
  }

  // eslint-disable-next-line class-methods-use-this
  clearSavedData() {
    localStorage.removeItem('pokerGameState');
    localStorage.removeItem('scp_poker_seen_items');
    reloadSeen();
  }

  saveToLocalStorage() {
    const saveData = {
      player: { chips: this.state.player.chips },
      game: { round: this.state.game.round },
      score: this.state.score,
      ui: {
        theme: this.state.ui.theme,
        locale: this.state.ui.locale,
        soundEnabled: this.state.ui.soundEnabled,
        animationsEnabled: this.state.ui.animationsEnabled,
      },
    };
    try {
      localStorage.setItem('pokerGameState', JSON.stringify(saveData));
    } catch {
      // Private/incognito mode or storage quota exceeded.
    }
  }

  loadFromLocalStorage() {
    let saved;
    try {
      saved = JSON.parse(localStorage.getItem('pokerGameState'));
    } catch {
      return;
    }
    if (!saved) return;

    Object.assign(this.state.player, saved.player);
    Object.assign(
      this.state.score,
      saved.score ?? saved.game?.score,
    );
    this.state.game.round = saved.game?.round || 1;
    Object.assign(this.state.ui, saved.ui);
    if (saved.ui?.locale) {
      this.emit('localeRestored', { locale: saved.ui.locale });
    }
  }
}
