/* eslint-disable no-param-reassign */
import { reloadSeen } from '../utils/seenItems.js';
import { createJokers } from '../jokers/index.js';
import { createVouchers } from '../vouchers/index.js';
import { getPayoutTable } from '../state/index.js';

const SAVE_VERSION = 2;

const isNumber = value => typeof value === 'number' && Number.isFinite(value);
const isString = value => typeof value === 'string';
const isBoolean = value => typeof value === 'boolean';
const isStringArray = value =>
  Array.isArray(value) && value.every(item => typeof item === 'string');

const copyNumber = (target, key, value) => {
  if (isNumber(value)) target[key] = value;
};

const copyBoolean = (target, key, value) => {
  if (isBoolean(value)) target[key] = value;
};

const copyString = (target, key, value) => {
  if (isString(value)) target[key] = value;
};

export class PersistenceController {
  constructor({
    game,
    playerState,
    table,
    score,
    ui,
    emit,
    roundManager,
    croupier,
    modifierContext,
    applyModifierAction,
  }) {
    this.game = game;
    this.playerState = playerState;
    this.table = table;
    this.score = score;
    this.ui = ui;
    this.emit = emit;
    this.roundManager = roundManager;
    this.croupier = croupier;
    this.modifierContext = modifierContext;
    this.applyModifierAction = applyModifierAction;
  }

  // eslint-disable-next-line class-methods-use-this
  clearSavedData() {
    localStorage.removeItem('pokerGameState');
    localStorage.removeItem('scp_poker_seen_items');
    reloadSeen();
  }

  saveToLocalStorage() {
    const saveData = {
      version: SAVE_VERSION,
      player: {
        chips: this.playerState.chips,
        roundScore: this.playerState.roundScore,
        moneySpent: this.playerState.moneySpent,
        itemsBought: this.playerState.itemsBought,
        playedCount: this.playerState.playedCount,
        discardsCount: this.playerState.discardsCount,
      },
      game: {
        round: this.game.round,
        targetScore: this.game.targetScore,
        maxHands: this.game.maxHands,
        maxDiscards: this.game.maxDiscards,
        maxHandSize: this.game.maxHandSize,
        maxPlayingHand: this.game.maxPlayingHand,
      },
      score: { ...this.score },
      jokers: this.playerState.jokers.map(joker => joker.id),
      vouchers: this.playerState.vouchers.map(voucher => voucher.id),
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
      return false;
    }
    if (!saved) return false;

    const savedPlayer =
      saved.player && typeof saved.player === 'object' ? saved.player : {};
    const savedGame =
      saved.game && typeof saved.game === 'object' ? saved.game : {};
    const savedScore =
      saved.score && typeof saved.score === 'object' ? saved.score : {};
    const savedUI = saved.ui && typeof saved.ui === 'object' ? saved.ui : {};

    const round = isNumber(savedGame.round) ? savedGame.round : 1;
    const safeRound = Number.isInteger(round) && round > 0 ? round : 1;

    copyNumber(this.playerState, 'chips', savedPlayer.chips);
    copyNumber(
      this.playerState,
      'roundScore',
      savedPlayer.roundScore ?? savedPlayer.score,
    );
    // roundScore is restored so the UI shows the correct persisted value,
    // but it must be reset before the round starts — the player hasn't played
    // any hands in this session yet.
    this.playerState.roundScore = 0;
    copyNumber(this.playerState, 'moneySpent', savedPlayer.moneySpent);
    copyNumber(this.playerState, 'itemsBought', savedPlayer.itemsBought);
    copyNumber(this.playerState, 'playedCount', savedPlayer.playedCount);
    copyNumber(this.playerState, 'discardsCount', savedPlayer.discardsCount);

    copyString(this.ui, 'theme', savedUI.theme);
    copyString(this.ui, 'locale', savedUI.locale);
    copyBoolean(this.ui, 'soundEnabled', savedUI.soundEnabled);
    copyBoolean(this.ui, 'animationsEnabled', savedUI.animationsEnabled);
    if (this.ui.locale) {
      this.emit('localeRestored', { locale: this.ui.locale });
    }

    if (saved.version === SAVE_VERSION) {
      copyNumber(this.game, 'maxHands', savedGame.maxHands);
      copyNumber(
        this.game,
        'targetScore',
        savedGame.targetScore ?? savedGame.score,
      );
      copyNumber(this.game, 'maxDiscards', savedGame.maxDiscards);
      copyNumber(this.game, 'maxHandSize', savedGame.maxHandSize);
      copyNumber(this.game, 'maxPlayingHand', savedGame.maxPlayingHand);

      copyNumber(this.score, 'totalWins', savedScore.totalWins);
      copyNumber(this.score, 'totalLosses', savedScore.totalLosses);
      copyNumber(this.score, 'highestWin', savedScore.highestWin);
      copyNumber(this.score, 'currentStreak', savedScore.currentStreak);
      copyNumber(this.score, 'bestStreak', savedScore.bestStreak);

      this.game.round = safeRound;
      this.playerState.jokers = [];
      this.playerState.vouchers = [];
      if (this.table) {
        this.table.payoutTable = getPayoutTable();
      }

      const jokerIds = isStringArray(saved.jokers) ? saved.jokers : [];
      const voucherIds = isStringArray(saved.vouchers) ? saved.vouchers : [];
      const jokerRegistry = new Map(
        createJokers().map(joker => [joker.id, joker]),
      );
      const voucherRegistry = new Map(
        createVouchers().map(voucher => [voucher.id, voucher]),
      );

      for (const id of jokerIds) {
        const joker = jokerRegistry.get(id);
        if (joker) {
          const onBuy = joker.onBuy?.(this.modifierContext);
          if (onBuy && this.applyModifierAction) {
            this.applyModifierAction(onBuy.action ?? 'update', onBuy);
          }
          this.playerState.jokers.push(joker);
        }
      }

      for (const id of voucherIds) {
        const voucher = voucherRegistry.get(id);
        if (voucher) {
          const onBuy = voucher.onBuy?.(this.modifierContext);
          if (onBuy && this.applyModifierAction) {
            this.applyModifierAction(onBuy.action ?? 'update', onBuy);
          }
          this.playerState.vouchers.push(voucher);
        }
      }

      copyNumber(this.game, 'maxHands', savedGame.maxHands);
      copyNumber(this.game, 'maxDiscards', savedGame.maxDiscards);
      copyNumber(this.game, 'maxHandSize', savedGame.maxHandSize);
      copyNumber(this.game, 'maxPlayingHand', savedGame.maxPlayingHand);
    } else {
      copyNumber(this.game, 'maxHands', savedGame.maxHands);
      copyNumber(this.game, 'maxDiscards', savedGame.maxDiscards);
      copyNumber(this.game, 'maxHandSize', savedGame.maxHandSize);
      copyNumber(this.game, 'maxPlayingHand', savedGame.maxPlayingHand);
      copyNumber(
        this.game,
        'targetScore',
        savedGame.targetScore ?? savedGame.score,
      );

      copyNumber(this.game, 'round', savedGame.round);
      this.playerState.jokers = [];
      this.playerState.vouchers = [];
    }

    if (this.croupier) {
      this.croupier.setMaxHandSize(this.game.maxHandSize);
    }
    if (this.roundManager) {
      this.roundManager.restore(this.game.round);
    }
    return true;
  }
}
