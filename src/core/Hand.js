import Pokersolver from 'pokersolver';

class Hand { 
  constructor() {}

  giveHand(deck, { start, end }) {
    const _deck = [...deck]
    return _deck.slice(start, end)
  }

  checkHand(hand) {
    var resolvedHand = Pokersolver.Hand.solve(hand);

    return {
      name: resolvedHand.name,
      description: resolvedHand.descr,
    };
  }
}

export default Hand