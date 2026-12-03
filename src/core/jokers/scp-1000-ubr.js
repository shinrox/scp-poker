import { msg } from '@lit/localize';
import Joker from './base.js';

// Cards with odd order index: 3(1), 5(3), 7(5), 9(7), J(9)
const isOdd = card => card.order % 2 === 1;

export class SCP1000UBR extends Joker {
  id = 'scp-1000-ubr';
  _price = 3;
  quality = 2;
  bonusMult = 3;
  icon = 'scp-frank';
  hasPair = true;

  get name() {
    return msg('SCP-1000-UBR');
  }

  powerUps = [
    { type: 'mult', value: '[+3]' },
  ];

  get description() {
    return `
    <div>
      <p>
        <scp-power-up type="mult" value="+${this.bonusMult}"></scp-power-up>
        <small>${msg('per odd card (3, 5, 7, 9, J) in the played hand.')}</small>
      </p>
      <p>
        <scp-power-up icon-size="md" show-icon type="discard" value="-1"></scp-power-up>
        <scp-power-up icon-size="md" show-icon type="hand" value="+2"></scp-power-up>
      </p>
    </div>
    `;
  }

  onBuy(store) {
    super.onBuy();
    const partner = store.player?.jokers?.find(
      j => j.id === 'scp-1101-ubr',
    );
    if (partner) {
      return { action: 'fuseJokers', partnerUuid: partner.uuid };
    }
    return {
      action: 'update',
      base: 'game',
      data: {
        maxDiscards: store.game.maxDiscards - 1,
        maxHands:    store.game.maxHands + 2,
      },
    };
  }

  onSell(store) {
    super.onSell();
    return {
      action: 'update',
      base: 'game',
      data: {
        maxDiscards: store.game.maxDiscards + 1,
        maxHands:    store.game.maxHands - 2,
      },
    };
  }

  onEvaluated(store) {
    const oddCount = store.table.hand.filter(c => c.scoring && isOdd(c)).length;
    const bonus = oddCount * this.bonusMult;
    this._scoring = oddCount > 0;
    if (this._scoring) {
      this.scores = [{ type: 'mult', value: `+${bonus}` }];
    }
    return {
      action: 'update',
      base: 'table',
      data: { currentMult: store.table.currentMult + bonus },
    };
  }
}
