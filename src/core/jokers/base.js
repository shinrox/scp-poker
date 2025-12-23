export class Joker {
  uuid;

  name;

  price;

  quality;

  constructor({ name, price = 5, quality = 0 } = {}) {
    this.uuid = crypto.randomUUID();
    this.name = name;
    this.price = price;
    this.quality = quality;
  }
}

export default Joker;
