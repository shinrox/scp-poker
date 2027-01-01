# S.C.P. Poker

> **Secure. Contain. Protect your poker game.**

A browser-based poker card game with an [SCP Foundation](https://scp-wiki.net/) thematic twist. Beat a score target each round using poker hands, jokers, and vouchers — then spend your winnings in the shop before the next containment cycle begins.

[![Live Demo](https://img.shields.io/badge/Play%20Now-shinrox.github.io%2Fscp-poker-4a7b62?style=for-the-badge&logo=github)](https://shinrox.github.io/scp-poker/)

---

## Live Demo

**[https://shinrox.github.io/scp-poker/](https://shinrox.github.io/scp-poker/)**

Installable as a PWA — open the link on mobile and add to home screen.

---

## Screenshots

<div align="center">

| Splash | Start |
|:---:|:---:|
| ![SCP Poker PWA splash screen with animated SCP Foundation logo on dark background](docs/screenshots/splash.png) | ![SCP Poker start screen with title and New Game, Load Game, Info, Settings buttons](docs/screenshots/start.png) |

| Game — select cards | Game — scoring |
|:---:|:---:|
| ![SCP Poker game table Round 1 showing 7 dealt cards ready to select](docs/screenshots/game-deal.png) | ![SCP Poker scoring Two Pairs hand with chips 56 × mult 2 shown on played cards](docs/screenshots/game-scoring.png) |

| Game — with joker | Shop |
|:---:|:---:|
| ![SCP Poker Round 3 game table with joker active and Straight hand selected](docs/screenshots/game-with-joker.png) | ![SCP Poker between-round shop showing jokers and vouchers available to buy](docs/screenshots/shop.png) |

| Info — joker catalog | Info — hand scores |
|:---:|:---:|
| ![SCP Poker info modal jokers tab showing revealed and mystery unknown joker cards](docs/screenshots/info-jokers.png) | ![SCP Poker info modal hands tab showing all poker hand rankings with chips and multipliers](docs/screenshots/info-hands.png) |

| Settings | Desktop |
|:---:|:---:|
| ![SCP Poker settings modal with language, theme, analytics toggle, and quit game options](docs/screenshots/settings.png) | ![SCP Poker game table on desktop showing Round 4 with 7 cards and sidebar score panel](docs/screenshots/game-desktop.png) |

</div>

---

## Gameplay

S.C.P. Poker is a **single-player roguelike card game** inspired by Balatro, reskinned with SCP Foundation lore.

### Rules

| Concept | Description |
|---|---|
| **Rounds** | Each round has a target score. Beat it to advance. |
| **Hands** | Select up to 5 cards by default (up to 7 after buying the Max Playing Hand voucher) and play a standard poker hand. Higher hands score more. |
| **Chips × Mult** | Your score = base chips × multiplier. Both values accumulate during scoring. |
| **Discards** | Swap unwanted cards before playing — limited per round. |
| **Shop** | Between rounds, spend chips on **Jokers** (passive modifiers) and **Vouchers** (permanent upgrades). |
| **Game Over** | Fail to reach the round target with your remaining hands and it's over. |

### Hand Rankings

Standard poker hands apply — High Card through Royal Flush. Each hand has a base chips and multiplier value that improves as you play it more.

### Jokers & Vouchers

- **Jokers** — equippable modifiers that trigger during scoring (e.g. bonus mult for suited cards, chips per discard).
- **Vouchers** — permanent upgrades purchased in the shop (e.g. extra hand slots, larger deck, shop discounts).

Both are hidden in the info panel until they appear in your shop at least once — the more you play, the more you discover.

---

## Features

- **Poker hand evaluation** via [`pokersolver`](https://github.com/goldfire/pokersolver)
- **Joker & Voucher system** — 20+ modifiers with unique scoring effects
- **Shop between rounds** — buy, sell, and strategise
- **Localization** — English and pt-BR via XLIFF / `@lit/localize`
- **PWA** — installable, offline-capable, splash screen, SW update notifications
- **Dark mode** — full theme support via Pure Design System
- **Privacy-first** — optional analytics, cookie consent, local-only save data

---

## Tech Stack

| Layer | Technology |
|---|---|
| Language | Vanilla JavaScript (ESM) |
| UI Components | [Lit 3](https://lit.dev/) web components |
| Design System | [Pure Design System (PDS)](https://puredesignsystem.z6.web.core.windows.net/storybook/) |
| Routing | `@lit-labs/router` + `@virtualstate/navigation` |
| Hand evaluation | `pokersolver` |
| Build | Vite 7 |
| Testing | Web Test Runner + Vitest |
| i18n | `@lit/localize` + XLIFF |
| PWA | `vite-plugin-pwa` + Workbox |
| CI/CD | GitHub Actions → GitHub Pages |

---

## Getting Started

```bash
npm install
npm run dev        # start HTTPS dev server
```

### Other commands

```bash
npm run build      # production build (runs pds:build first)
npm run test       # web-test-runner with coverage
npm run test:unit  # vitest unit tests
npm run lint       # ESLint + Prettier check
npm run format     # ESLint + Prettier auto-fix
npm run i18n:extract  # extract translatable strings to xliff/
npm run i18n:build    # compile xliff translations
```

`git config blame.ignoreRevsFile .git-blame-ignore-revs`

---

## Project Structure

```
src/
├── app.js              # entry point — PDS init, component imports, SW update
├── components/         # scp-* web components (Lit)
├── views/              # view-start, view-game (router pages)
├── core/               # game logic (GameStore, Shop, Scoring, Jokers, Vouchers)
│   ├── GameStore.js    # central state store
│   ├── Shop.js         # shop manager
│   ├── ScoringEngine.js
│   ├── jokers/         # joker definitions
│   ├── vouchers/       # voucher definitions
│   └── utils/          # paths, seenItems, shared helpers
├── styles/             # global CSS, CSS custom properties
└── generated/          # lit-localize output (do not edit)
public/
└── assets/pds/         # READ-ONLY: compiled PDS output
xliff/
└── pt-BR.xlf           # Brazilian Portuguese translations
```

---

## Localization

Translations live in `xliff/pt-BR.xlf`. To add a new locale:

1. Add the locale code to `lit-localize.json`
2. Run `npm run i18n:extract` to generate the XLIFF file
3. Translate the `<target>` entries
4. Run `npm run i18n:build` to compile

---

## Save Data

Game progress, settings, and seen shop items are stored in `localStorage` under:

| Key | Contents |
|---|---|
| `pokerGameState` | chips, round, theme, locale |
| `scp_poker_seen_items` | set of shop item ids seen in the shop |
| `SCP-poker_Consent` | analytics consent (`GRANTED` / `DENIED`) |

Clear all data via **Settings → Clear saved data** in-game.

---

## License

GPL-3.0 — see [LICENSE.txt](./LICENSE.txt) for details.

SCP Foundation names, lore, and concepts are licensed under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
