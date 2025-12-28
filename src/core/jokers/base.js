export class Joker {
  uuid;

  name;

  quality;

  _price;

  _sold;

  sellRatio = 0.75;

  get price() {
    if (this._sold) {
      return Math.floor(this._price * this.sellRatio);
    }

    return this._price;
  }

  get sold() {
    return this._sold;
  }

  constructor({ name, price = 5, quality = 0 } = {}) {
    this.uuid = crypto.randomUUID();
    this.name = name;
    this._price = price;
    this.quality = quality;
  }

  onBuy() {
    this._sold = true;
  }

  onSell() {
    this._sold = false;
  }
}

export default Joker;
