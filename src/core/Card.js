const FACE_CARD_VALUE = 10;
const ACE_CARD_VALUE = 11;

const cardValuesByKey = {
  A: ACE_CARD_VALUE,
  K: FACE_CARD_VALUE,
  Q: FACE_CARD_VALUE,
  J: FACE_CARD_VALUE,
  T: FACE_CARD_VALUE,
};

const getCardValueByKey = card => cardValuesByKey[card];

const cardValueGetters = {
  A: getCardValueByKey,
  K: getCardValueByKey,
  Q: getCardValueByKey,
  J: getCardValueByKey,
  T: getCardValueByKey,
  default(value) {
    return +value;
  },
};

export const createCard = (card, suit) => {
  const getter = cardValueGetters[card] ?? cardValueGetters.default;

  return {
    id: crypto.randomUUID(),
    value: `${card}${suit}`,
    card,
    points: getter(card),
    suit,
  };
};
