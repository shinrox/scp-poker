const FACE_CARD_VALUE = 10;
const ACE_CARD_VALUE = 11;

const cardValuesByKey = {
  A: { points: ACE_CARD_VALUE, order: 14 },
  K: { points: FACE_CARD_VALUE, order: 13 },
  Q: { points: FACE_CARD_VALUE, order: 12 },
  J: { points: FACE_CARD_VALUE, order: 11 },
  T: { points: FACE_CARD_VALUE, label: FACE_CARD_VALUE, order: 10 },
};

const getCardValueByKey = card => {
  const { label = card, points, order } = cardValuesByKey[card];
  return {
    label,
    points,
    order,
  };
};

const cardValueGetters = {
  A: getCardValueByKey,
  K: getCardValueByKey,
  Q: getCardValueByKey,
  J: getCardValueByKey,
  T: getCardValueByKey,
  default(value) {
    return {
      points: +value,
      label: value,
    };
  },
};

export const createCard = (card, suit) => {
  const infoGetter = cardValueGetters[card] ?? cardValueGetters.default;
  const { points, label, order = points } = infoGetter(card);
  return {
    id: crypto.randomUUID(),
    value: `${card}${suit}`,
    card,
    label,
    points,
    suit,
    order,
  };
};
