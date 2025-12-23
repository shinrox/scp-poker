export class HandUpgradeVoucher {
  name = 'Overstock';

  description = 'Add an additional card slot to the shop.';

  price = 10;

  bonusHand = 1;

  onBuy(data) {
    data.increaseHands({
      maxHands: data.game.maxHands + this.bonusHand,
    });
  }
}
