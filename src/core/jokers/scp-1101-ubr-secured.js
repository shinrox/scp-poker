import { msg } from '@lit/localize';
import Joker from './base.js';

const PRIME_LABELS = new Set(['A', '7']);

export class SCP1101UBRSecured extends Joker {
  id = 'scp-1101-ubr-secured';
  _price = 15;
  quality = 5;
  fusionOnly = true; // never appears in shop — obtained only via fusion
  bonusMult = 10;
  bonusChips = 100;
  icon = 'tio-spoon';

  get name() {
    return msg('SCP-1101-UBR (Secured)');
  }

  powerUps = [
    { type: 'hand',  value: '[+1]', icon: true },
    { type: 'joker',  value: '[+1]', icon: true },
  ];

  get description() {
    return `
      <p>
        <scp-power-up type="mult"  value="+${this.bonusMult}"></scp-power-up>
        <small>${msg('per hand played.')}</small>

        <scp-power-up type="chips" value="+${this.bonusChips}"></scp-power-up>
        <small>${msg('for each prime card (A, 7) in the played hand.')}</small>
      </p>
    `;
  }

  onBuy(store) {
    super.onBuy();
    return {
      action: 'update',
      base: 'game',
      data: {
        maxPlayerJokers: store.game.maxPlayerJokers + 1,
        maxHands:        store.game.maxHands + 1,
      },
    };
  }

  onSell(store) {
    super.onSell();
    return {
      action: 'update',
      base: 'game',
      data: {
        maxPlayerJokers: store.game.maxPlayerJokers - 1,
        maxHands:        store.game.maxHands - 1,
      },
    };
  }

  onEvaluated(store) {
    const primeCount = store.table.hand.filter(
      c => c.scoring && PRIME_LABELS.has(c.label),
    ).length;

    const totalMult  = this.bonusMult;
    const totalChips = primeCount * this.bonusChips;

    this._scoring = true;
    this.scores = [
      { type: 'mult',  value: `+${totalMult}`  },
      ...(primeCount > 0
        ? [{ type: 'chips', value: `+${totalChips}` }]
        : []),
    ];

    return {
      action: 'update',
      base: 'table',
      data: {
        currentMult:  store.table.currentMult  + totalMult,
        currentChips: store.table.currentChips + totalChips,
      },
    };
  }
}
