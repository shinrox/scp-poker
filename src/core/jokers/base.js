export class Joker {
  uuid;

  name;

  quality = 0;

  _price = 5;

  _sold;

  _scoring;

  scores = [];

  sellRatio = 0.75;

  canSell = true;

  get scoring() {
    return this._scoring;
  }

  get price() {
    if (this._sold) {
      return Math.floor(this._price * this.sellRatio);
    }

    return this._price;
  }

  get sold() {
    return this._sold;
  }

  constructor({ name } = {}) {
    this.uuid = crypto.randomUUID();
    this.name = name;
  }

  onBuy() {
    this._sold = true;
  }

  onSell() {
    this._sold = false;
  }

  onRoundEnd() {
    this.scores = [];
    this._scoring = false;
  }
}

export default Joker;
