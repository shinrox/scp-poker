import { msg } from '@lit/localize';
import Joker from './base.js';

export class SCP1101UBR extends Joker {
  id = 'scp-1101-ubr';
  _price = 7;
  quality = 0;
  bonusMult = 4;
  bonusChips = 50;
  icon = 'spoon-simple';
  hasPair = true;

  get name() {
    return msg('SCP-1101-UBR');
  }

  powerUps = [
    { type: 'joker', value: '[-1]', icon: true },
    { type: 'discard', value: '[+2]', icon: true },
  ];

  get description() {
    return `
      <p>
        <scp-power-up type="mult"  value="+${this.bonusMult}"></scp-power-up>
        ${msg('and')}
        <scp-power-up type="chips" value="+${this.bonusChips}"></scp-power-up>
        ${msg('per hand played.')}
      </p>
    `;
  }

  onBuy(store) {
    super.onBuy();
    const partner = store.player?.jokers?.find(
      j => j.id === 'scp-1000-ubr',
    );
    if (partner) {
      return { action: 'fuseJokers', partnerUuid: partner.uuid };
    }
    return {
      action: 'update',
      base: 'game',
      data: {
        maxPlayerJokers: store.game.maxPlayerJokers - 1,
        maxDiscards:     store.game.maxDiscards + 2,
      },
    };
  }

  onSell(store) {
    super.onSell();
    return {
      action: 'update',
      base: 'game',
      data: {
        maxPlayerJokers: store.game.maxPlayerJokers + 1,
        maxDiscards:     store.game.maxDiscards - 2,
      },
    };
  }

  onEvaluated(store) {
    this._scoring = true;
    this.scores = [
      { type: 'mult',  value: `+${this.bonusMult}`  },
      { type: 'chips', value: `+${this.bonusChips}` },
    ];
    return {
      action: 'update',
      base: 'table',
      data: {
        currentMult:  store.table.currentMult  + this.bonusMult,
        currentChips: store.table.currentChips + this.bonusChips,
      },
    };
  }
}
