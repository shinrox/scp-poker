import { msg } from '@lit/localize';
import Joker from './base.js';
import { getRandom } from '../utils/index.js';

export class SCP1101UBR extends Joker {
  id = 'scp-1101-ubr';
  _price = 7;
  quality = 0;
  maxChips = 150;
  minChips = 10;
  icon = 'spoon-simple';
  hasPair = true;

  get name() {
    return msg('SCP-1101-UBR');
  }

  powerUps = [
    { type: 'chips', value: '[+?]' },
  ];

  get description() {
    return `
      <div>
        <p>
          <scp-power-up type="chips" value="+RANDOM"></scp-power-up> <small>(${this.minChips} ${msg('to')} ${this.maxChips})</small>
        </p>
        <p>
          <scp-power-up icon-size="md" show-icon type="joker" value="-1"></scp-power-up>
          <scp-power-up icon-size="md" show-icon type="discard" value="+2"></scp-power-up>
        </p>
      </div>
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
    const bonus = getRandom({ min: this.minChips, max: this.maxChips });

    this.scores = [
      { type: 'chips', value: `+${bonus}` },
    ];
    return {
      action: 'update',
      base: 'table',
      data: {
        currentChips: store.table.currentChips + bonus,
      },
    };
  }
}
