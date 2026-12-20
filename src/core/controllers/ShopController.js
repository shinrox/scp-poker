import { dispatchModifiers } from '../ModifierDispatcher.js';
import { markSeen } from '../utils/seenItems.js';
import { SCP1101UBRSecured } from '../jokers/scp-1101-ubr-secured.js';

export class ShopController {
  constructor({ state, shopManager, notify, applyModifierAction }) {
    this.state = state;
    this.shopManager = shopManager;
    this.notify = notify;
    this.applyModifierAction = applyModifierAction;
  }

  prepare() {
    this.state.game.jokers = this.shopManager.getJokers(this.state.game);
    dispatchModifiers(
      'onPicked',
      this.state.game.jokers,
      this.state,
      (action, data) => this.applyModifierAction(action, data),
    );
    this.state.game.vouchers =
      this.shopManager.getVouchers(this.state.game);
    markSeen(...this.state.game.jokers, ...this.state.game.vouchers);
  }

  handleBuy(detail) {
    const { type, uuid } = detail;
    const capacityKey = { jokers: 'maxPlayerJokers' };
    if (this.state.player[type].length >= this.state.game[capacityKey[type]]) {
      return;
    }

    const shelfItem =
      this.state.game[type].find(item => item.uuid === uuid);
    if (!shelfItem || shelfItem.sold) return;

    if (
      type === 'jokers' &&
      this.state.player.jokers.some(joker => joker.id === shelfItem.id)
    ) {
      return;
    }

    const soloIds = new Set(['scp-1101-ubr', 'scp-1000-ubr']);
    if (
      type === 'jokers' &&
      soloIds.has(shelfItem.id) &&
      this.state.player.jokers.some(
        joker => joker.id === 'scp-1101-ubr-secured',
      )
    ) {
      return;
    }
    if (shelfItem.price > this.state.player.chips) return;

    this.state.player.chips -= shelfItem.price;
    this.state.player.moneySpent =
      (this.state.player.moneySpent || 0) + shelfItem.price;
    const onBuy = shelfItem.onBuy?.(this.state);

    if (onBuy?.action === 'fuseJokers') {
      this._fuseJokers(type, uuid, onBuy.partnerUuid);
      return;
    }

    if (onBuy) this.applyModifierAction(onBuy.action, onBuy);
    this.state.player[type].push(shelfItem);
    this.state.player.itemsBought =
      (this.state.player.itemsBought || 0) + 1;
    this.notify();
  }

  _fuseJokers(type, uuid, partnerUuid) {
    if (type !== 'jokers') return;

    const partnerIndex = this.state.player.jokers.findIndex(
      joker => joker.uuid === partnerUuid,
    );
    if (partnerIndex !== -1) {
      const partner = this.state.player.jokers[partnerIndex];
      const onPartnerSell = partner.onSell?.(this.state);
      if (onPartnerSell) {
        this.applyModifierAction(onPartnerSell.action, onPartnerSell);
      }
      this.state.player.jokers.splice(partnerIndex, 1);
    }

    this.state.game.jokers = this.state.game.jokers.filter(
      joker => joker.uuid !== uuid && joker.uuid !== partnerUuid,
    );

    const secured = new SCP1101UBRSecured({});
    const onSecuredBuy = secured.onBuy?.(this.state);
    if (onSecuredBuy) {
      this.applyModifierAction(onSecuredBuy.action, onSecuredBuy);
    }
    this.state.player.jokers.push(secured);
    this.state.player.itemsBought =
      (this.state.player.itemsBought || 0) + 1;
    this.notify();
  }

  handleSell(detail) {
    const { type, uuid } = detail;
    const index = this.state.player[type].findIndex(
      item => item.uuid === uuid,
    );
    if (index === -1) return;

    const item = this.state.player[type][index];
    const refund = item.price;
    const onSell = item.onSell?.(this.state);

    this.state.player[type].splice(index, 1);
    if (onSell) {
      this.applyModifierAction(onSell.action, onSell);
    }
    this.state.player.chips += refund;
    this.notify();
  }
}
