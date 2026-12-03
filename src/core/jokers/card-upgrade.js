import { msg, str } from '@lit/localize';
import Joker from './base.js';

export class CardUpgradeJoker extends Joker {
  id = 'card-upgrade';
  bonusChips = 5;

  quality = 1;

  icon = 'up-out';

  get name() {
    return msg('Card upgrade');
  }

  get powerUps() {
    return [{ type: 'chips', value: `+${this.bonusChips}` }];
  }

  get description() {
    return `
      <p>${msg('Upgrade played card when scored.')}</p>
      <p><scp-power-up type="chips" value="+${this.bonusChips}"></scp-power-up> ${msg('chips per lvl')}</p>
      <p>${msg('Max lvl. 10')}</p>
      `;
  }

  onScored(data) {
    const validCards = data.table.hand.filter(
      item => item.selected && item.lvl < 10,
    );

    this._scoring = validCards.length > 0;

    if (this._scoring) {
      this.scores = [
        {
          type: 'chips',
          value: `+${this.bonusChips}`,
        },
      ];
    }

    return {
      action: 'updateCards',
      data: {
        validCards,
        chips: this.bonusChips,
      },
    };
  }
}
