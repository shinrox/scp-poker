import { dispatchModifiers } from '../ModifierDispatcher.js';
import { markSeen } from '../utils/seenItems.js';
import { SCP1101UBRSecured } from '../jokers/scp-1101-ubr-secured.js';

export function sellItem(options, detail) {
  const { playerState, modifierContext, notify, applyModifierAction } = options;
  const { type, uuid } = detail;
  const index = playerState[type].findIndex(item => item.uuid === uuid);
  if (index === -1) return;

  const item = playerState[type][index];
  const refund = item.price;
  const onSell = item.onSell?.(modifierContext);

  playerState[type].splice(index, 1);
  if (onSell) applyModifierAction(onSell.action, onSell);
  playerState.chips += refund;
  notify();
}

export class ShopController {
  constructor({
    game,
    playerState,
    modifierContext,
    shopManager,
    notify,
    applyModifierAction,
  }) {
    this.game = game;
    this.playerState = playerState;
    this.modifierContext = modifierContext;
    this.shopManager = shopManager;
    this.notify = notify;
    this.applyModifierAction = applyModifierAction;
  }

  prepare() {
    this.game.jokers = this.shopManager.getJokers(this.game);
    dispatchModifiers(
      'onPicked',
      this.game.jokers,
      this.modifierContext,
      this.applyModifierAction,
    );
    this.game.vouchers = this.shopManager.getVouchers(this.game);
    markSeen(...this.game.jokers, ...this.game.vouchers);
  }

  handleBuy(detail) {
    const { type, uuid } = detail;
    const capacityKey = { jokers: 'maxPlayerJokers' };
    if (this.playerState[type].length >= this.game[capacityKey[type]]) {
      return;
    }

    const shelfItem = this.game[type].find(item => item.uuid === uuid);
    if (!shelfItem || shelfItem.sold) return;

    if (
      type === 'jokers' &&
      this.playerState.jokers.some(joker => joker.id === shelfItem.id)
    ) {
      return;
    }

    const soloIds = new Set(['scp-1101-ubr', 'scp-1000-ubr']);
    if (
      type === 'jokers' &&
      soloIds.has(shelfItem.id) &&
      this.playerState.jokers.some(
        joker => joker.id === 'scp-1101-ubr-secured',
      )
    ) {
      return;
    }
    if (shelfItem.price > this.playerState.chips) return;

    this.playerState.chips -= shelfItem.price;
    this.playerState.moneySpent =
      (this.playerState.moneySpent || 0) + shelfItem.price;
    const onBuy = shelfItem.onBuy?.(this.modifierContext);

    if (onBuy?.action === 'fuseJokers') {
      this._fuseJokers(type, uuid, onBuy.partnerUuid);
      return;
    }

    if (onBuy) this.applyModifierAction(onBuy.action, onBuy);
    this.playerState[type].push(shelfItem);
    this.playerState.itemsBought = (this.playerState.itemsBought || 0) + 1;
    this.notify();
  }

  _fuseJokers(type, uuid, partnerUuid) {
    if (type !== 'jokers') return;

    const partnerIndex = this.playerState.jokers.findIndex(
      joker => joker.uuid === partnerUuid,
    );
    if (partnerIndex !== -1) {
      const partner = this.playerState.jokers[partnerIndex];
      const onPartnerSell = partner.onSell?.(this.modifierContext);
      if (onPartnerSell) {
        this.applyModifierAction(onPartnerSell.action, onPartnerSell);
      }
      this.playerState.jokers.splice(partnerIndex, 1);
    }

    this.game.jokers = this.game.jokers.filter(
      joker => joker.uuid !== uuid && joker.uuid !== partnerUuid,
    );

    const secured = new SCP1101UBRSecured({});
    const onSecuredBuy = secured.onBuy?.(this.modifierContext);
    if (onSecuredBuy) {
      this.applyModifierAction(onSecuredBuy.action, onSecuredBuy);
    }
    this.playerState.jokers.push(secured);
    this.playerState.itemsBought = (this.playerState.itemsBought || 0) + 1;
    this.notify();
  }

  handleSell(detail) {
    sellItem(this, detail);
  }
}
