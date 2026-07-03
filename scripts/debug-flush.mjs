import Pokersolver from 'pokersolver';
const { Hand, Game: G } = Pokersolver;
const STD = new G('standard');
const PG  = new G('paigowpokerfull');

function inspect(label, cards, game) {
  const h = Hand.solve(cards, game);
  const values = h.values.map(g =>
    g == null ? null : Array.isArray(g) ? g.map(c => c.value + c.suit) : String(g)
  );
  console.log(`${label}`);
  console.log(`  name="${h.name}" rank=${h.rank} descr="${h.descr}"`);
  console.log(`  h.cards: ${h.cards.map(c => c.value + c.suit).join(' ')}`);
  console.log(`  values:  ${JSON.stringify(values)}`);
  console.log('');
}

// 5-card flush — standard
inspect('FLUSH 5-card [2h 5h 8h Jh Kh]', ['2h','5h','8h','Jh','Kh'], STD);

// 7-card flush — all 7 same suit (pai gow)
inspect('FLUSH 7-card all-same-suit [2h 3h 5h 7h 8h Jh Kh]', ['2h','3h','5h','7h','8h','Jh','Kh'], PG);

// 7-card flush — 5 same suit + 2 off-suit (pai gow)
inspect('FLUSH 7-card 5-suit [2h 5h 8h Jh Kh 3d 7c]', ['2h','5h','8h','Jh','Kh','3d','7c'], PG);

// 7-card flush — exactly 5 same suit (standard game with 7 cards)
inspect('FLUSH 7-card [2h 5h 8h Jh Kh 3d 7c] STD', ['2h','5h','8h','Jh','Kh','3d','7c'], STD);

// 6-card flush — 6 same suit (pai gow)
inspect('FLUSH 6-card [2h 5h 8h Jh Qh Kh]', ['2h','5h','8h','Jh','Qh','Kh'], PG);
