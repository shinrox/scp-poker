export class Voucher {
  uuid;

  constructor() {
    this.uuid = crypto.randomUUID();
  }
}
