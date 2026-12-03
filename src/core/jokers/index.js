import { CardUpgradeJoker } from './card-upgrade.js';
import { CashJoker } from './cash.js';
import { ChipsJoker } from './chips.js';
import { FaceJoker } from './face-cards.js';
import { HandTrackerJoker } from './hand-tracker.js';
import { HandJoker } from './hand.js';
import { LowestHandRankJoker } from './lowest-hand-rank.js';
import { MultJoker } from './multiplier.js';
import { NoDiscardsJoker } from './no-discards.js';
import { RandomMultJoker } from './random-mult.js';
import { SelfDestructableJoker } from './self-destructable.js';
import { SuitJoker } from './suit.js';
import { SCP1101UBR } from './scp-1101-ubr.js';
import { SCP1000UBR } from './scp-1000-ubr.js';
import { SCP1101UBRSecured } from './scp-1101-ubr-secured.js';

import { getPayoutTable } from '../state/index.js';

export const getHandJokers = () => {
  const payoutTable = getPayoutTable();
  const hands = Object.values(payoutTable);
  const result = [];

  hands.forEach((hand, i) => {
    result.push(
      new HandJoker({
        ...hand,
        rank: i,
      }),
      new HandTrackerJoker({
        ...hand,
        rank: i,
      }),
    );
  });

  return result;
};

export const getSuitJokers = () => {
  const suits = ['d', 's', 'h', 'c'];
  const result = [];

  suits.forEach(suit => {
    result.push(
      new SuitJoker({
        suit,
      }),
    );
  });

  return result;
};

export const createJokers = () => [
  new CardUpgradeJoker({}),
  new CashJoker({}),
  new ChipsJoker({}),
  new FaceJoker({}),
  ...getHandJokers(),
  new LowestHandRankJoker({}),
  new MultJoker({}),
  new NoDiscardsJoker({}),
  new RandomMultJoker({}),
  new SelfDestructableJoker({}),
  new SCP1101UBR({}),
  new SCP1000UBR({}),
  new SCP1101UBRSecured({}),
  ...getSuitJokers(),
];
