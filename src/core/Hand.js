// import Pokersolver from 'pokersolver';

class Hand {
  giveHand(deck, { start, end }) {
    const _deck = [...deck];
    return _deck.slice(start, end);
  }

  checkHand(hand) {
    // console.log(Pokersolver);
    // var resolvedHand = Pokersolver.Hand.solve(hand);

    return {
      hand,
      // name: resolvedHand.name,
      // description: resolvedHand.descr,
    };
  }
}

export default Hand;
