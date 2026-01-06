export class Voucher {
  uuid;

  _price;

  _sold;

  sellRatio = 0.75;

  iconRotate = '0';

  canSell = false;

  quality = 0;

  get price() {
    if (this._sold) {
      return Math.floor(this._price * this.sellRatio);
    }

    return this._price;
  }

  get sold() {
    return this._sold;
  }

  constructor() {
    this.uuid = crypto.randomUUID();
  }

  onBuy() {
    this._sold = true;
  }
}
