export class DiscardUpgradeVoucher {
  name = 'Trash pile';

  description = 'Add an additional card slot to the shop.';

  price = 8;

  bonusDiscards = 1;

  onBuy(data) {
    data.increaseDiscards({
      maxDiscards: data.game.maxDiscards + this.bonusDiscards,
    });
  }
}
