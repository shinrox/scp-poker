# Product: S.C.P. Poker

S.C.P. Poker ("Secure, Contain, Protect your poker game") is a browser-based poker card game with a [SCP Foundation](https://scp-wiki.net/) thematic twist. Players beat score targets across rounds, using cards, jokers, vouchers, and power-ups to progress. The game is a single-page application served in the browser, currently scoped to the Portuguese (pt-BR) locale.

## Core Game Concepts

- **Rounds**: Each round has a target score the player must beat.
- **Deck**: A standard card deck managed by the `Deck` and `Croupier` classes.
- **Hands**: Players form poker hands; `pokersolver` evaluates hand rankings.
- **Jokers & Vouchers**: Collectible modifiers that alter game rules or scoring.
- **Shop**: Between rounds the player can purchase jokers, vouchers, and power-ups.
- **Game Over**: Triggered when the player can no longer meet the round target.
