import Joker from './base.js';

export class ChipsJoker extends Joker {
  name = 'Chips';

  bonusChips = 30;

  icon = 'old-freak';

  powerUps = [
    {
      icon: 'poker-chip',
      label: '+30',
      value: 30,
      field: 'currentChips',
    },
  ];

  get description() {
    return `<chips>+${this.bonusChips}</chips> Chips for each remaining <u>discard</u>`;
  }

  onIndependent(data) {
    return {
      ...data,
      currentChips: data.currentChips + this.bonusChips * data.player.discards,
    };
  }
}
