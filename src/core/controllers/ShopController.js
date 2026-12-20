import { dispatchModifiers } from '../ModifierDispatcher.js';
import { markSeen } from '../utils/seenItems.js';
import { SCP1101UBRSecured } from '../jokers/scp-1101-ubr-secured.js';

export function sellItem(options, detail) {
  const { player, modifierContext, notify, applyModifierAction } = options;
  const { type, uuid } = detail;
  const index = player[type].findIndex(item => item.uuid === uuid);
  if (index === -1) return;

  const item = player[type][index];
  const refund = item.price;
  const onSell = item.onSell?.(modifierContext);

  player[type].splice(index, 1);
  if (onSell) applyModifierAction(onSell.action, onSell);
  player.chips += refund;
  notify();
}

export class ShopController {
  constructor({
    game,
    player,
    modifierContext,
    shopManager,
    notify,
    applyModifierAction,
  }) {
    this.game = game;
    this.player = player;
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
      (action, data) => this.applyModifierAction(action, data),
    );
    this.game.vouchers = this.shopManager.getVouchers(this.game);
    markSeen(...this.game.jokers, ...this.game.vouchers);
  }

  handleBuy(detail) {
    const { type, uuid } = detail;
    const capacityKey = { jokers: 'maxPlayerJokers' };
    if (this.player[type].length >= this.game[capacityKey[type]]) {
      return;
    }

    const shelfItem = this.game[type].find(item => item.uuid === uuid);
    if (!shelfItem || shelfItem.sold) return;

    if (
      type === 'jokers' &&
      this.player.jokers.some(joker => joker.id === shelfItem.id)
    ) {
      return;
    }

    const soloIds = new Set(['scp-1101-ubr', 'scp-1000-ubr']);
    if (
      type === 'jokers' &&
      soloIds.has(shelfItem.id) &&
      this.player.jokers.some(
        joker => joker.id === 'scp-1101-ubr-secured',
      )
    ) {
      return;
    }
    if (shelfItem.price > this.player.chips) return;

    this.player.chips -= shelfItem.price;
    this.player.moneySpent =
      (this.player.moneySpent || 0) + shelfItem.price;
    const onBuy = shelfItem.onBuy?.(this.modifierContext);

    if (onBuy?.action === 'fuseJokers') {
      this._fuseJokers(type, uuid, onBuy.partnerUuid);
      return;
    }

    if (onBuy) this.applyModifierAction(onBuy.action, onBuy);
    this.player[type].push(shelfItem);
    this.player.itemsBought = (this.player.itemsBought || 0) + 1;
    this.notify();
  }

  _fuseJokers(type, uuid, partnerUuid) {
    if (type !== 'jokers') return;

    const partnerIndex = this.player.jokers.findIndex(
      joker => joker.uuid === partnerUuid,
    );
    if (partnerIndex !== -1) {
      const partner = this.player.jokers[partnerIndex];
      const onPartnerSell = partner.onSell?.(this.modifierContext);
      if (onPartnerSell) {
        this.applyModifierAction(onPartnerSell.action, onPartnerSell);
      }
      this.player.jokers.splice(partnerIndex, 1);
    }

    this.game.jokers = this.game.jokers.filter(
      joker => joker.uuid !== uuid && joker.uuid !== partnerUuid,
    );

    const secured = new SCP1101UBRSecured({});
    const onSecuredBuy = secured.onBuy?.(this.modifierContext);
    if (onSecuredBuy) {
      this.applyModifierAction(onSecuredBuy.action, onSecuredBuy);
    }
    this.player.jokers.push(secured);
    this.player.itemsBought = (this.player.itemsBought || 0) + 1;
    this.notify();
  }

  handleSell(detail) {
    sellItem(this, detail);
  }
}
