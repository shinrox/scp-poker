import { reloadSeen } from '../utils/seenItems.js';

export class PersistenceController {
  constructor({ game, playerState, score, ui, emit }) {
    this.game = game;
    this.playerState = playerState;
    this.score = score;
    this.ui = ui;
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
      player: { chips: this.playerState.chips },
      game: { round: this.game.round },
      score: this.score,
      ui: {
        theme: this.ui.theme,
        locale: this.ui.locale,
        soundEnabled: this.ui.soundEnabled,
        animationsEnabled: this.ui.animationsEnabled,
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

    if (typeof saved.player?.chips === 'number') {
      this.playerState.chips = saved.player.chips;
    }
    Object.assign(
      this.score,
      saved.score ?? saved.game?.score,
    );
    this.game.round = saved.game?.round || 1;
    Object.assign(this.ui, saved.ui);
    if (saved.ui?.locale) {
      this.emit('localeRestored', { locale: saved.ui.locale });
    }
  }
}
