import Joker from './base.js';

export class CashJoker extends Joker {
  name = 'Trash Bank';

  bonusMultiplier = 2;

  cashRatio = 5;

  quality = 1;

  icon = 'piggy-bank';

  powerUps = [
    {
      icon: 'x',
      label: '[+2]',
      value: 2,
      field: 'currentMultiplier',
    },
  ];

  get description() {
    return `
      <strong>+${this.bonusMultiplier}</strong> Mult for every
      <pds-icon
        size="sm"
        icon="currency-dollar"
        sprite="/src/icons/scp-icons.svg">
      </pds-icon>
      ${this.cashRatio} you have
    `;
  }

  onIndependent(data) {
    const multAdd =
      this.bonusMultiplier * Math.floor(data.player.chips / this.cashRatio);

    return {
      ...data,
      currentMultiplier: data.currentMultiplier + multAdd,
    };
  }
}
