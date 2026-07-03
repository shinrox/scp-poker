# Project Structure

```
js-card-game/
├── src/
│   ├── app.js              # Entry point: PDS init, autoDefine mapper, app bootstrap
│   ├── components/         # Custom web components (scp-* prefix)
│   │   ├── scp-card/
│   │   │   ├── index.js    # LitElement component definition
│   │   │   └── styles.js   # Component-scoped CSS (Lit css`` template)
│   │   ├── scp-provider/   # App root / context provider
│   │   ├── scp-consent/    # Cookie consent
│   │   ├── scp-table/      # Game table UI
│   │   ├── scp-sidebar/    # Sidebar / scoring panel
│   │   ├── scp-dialog/     # Dialog wrapper
│   │   ├── scp-deck-info/
│   │   ├── scp-hands-info/
│   │   ├── scp-counter/
│   │   ├── scp-game-over/
│   │   ├── scp-help/
│   │   ├── scp-next-round/
│   │   ├── scp-power-up/
│   │   └── core-consumer/  # Shared context consumer mixin
│   ├── views/              # Route-level views (view-* prefix when used in HTML)
│   │   ├── config.js       # Router/view configuration
│   │   ├── game/index.js   # Game view
│   │   └── start/index.js  # Start/menu view
│   ├── core/               # Game logic (framework-agnostic JS classes)
│   │   ├── Croupier.js     # Deals cards, manages deck draws
│   │   ├── Deck.js         # Deck creation and shuffling
│   │   ├── GameRound.js    # Round scoring and state transitions
│   │   ├── GameStore.js    # Central game state store
│   │   ├── Shop.js         # Shop logic (jokers, vouchers, power-ups)
│   │   ├── context.js      # @lit/context context key definitions
│   │   ├── jokers/         # Joker modifier definitions
│   │   ├── vouchers/       # Voucher modifier definitions
│   │   ├── state/          # Reactive state helpers
│   │   ├── tracking/       # Analytics / consent tracking
│   │   └── utils/          # Shared utility functions
│   └── styles/
│       └── main.css        # Global stylesheet (PDS tokens, surface classes)
├── public/                 # Static assets served as-is
│   └── assets/pds/         # READ-ONLY: compiled PDS output (components, core, CSS)
├── test/                   # Web Test Runner test files (*.test.js)
├── index.html              # App shell with importmap and entry script
├── pds.config.js           # PDS design token configuration (source of truth for CSS)
├── vite.config.js
├── babel.config.json
├── web-test-runner.config.js
└── package.json
```

## Key Conventions

### Component Naming
- All app components use the `scp-` prefix (`scp-card`, `scp-table`, etc.)
- Each component lives in its own directory: `src/components/<tag-name>/`
- Component entry: `index.js` (LitElement class + `customElements.define`)
- Component styles: `styles.js` (exported Lit `css` tagged template, imported in `index.js`)

### View Naming
- Views use the `view-` prefix in HTML; file path is `src/views/<name>/index.js`
- The autoDefine mapper in `app.js` handles lazy registration automatically

### Auto-Registration
Components and views are lazy-loaded via PDS autoDefine — do not call `customElements.define` manually for `scp-*` or `view-*` elements encountered in templates. They self-register when first encountered in the DOM. Exception: `scp-consent` and `scp-provider` are eagerly defined in `app.js`.

### State & Context
- `@lit/context` is used for passing `GameStore` and related state down the component tree
- Context keys are defined in `src/core/context.js`
- `core-consumer` provides a shared mixin for components that consume context

### PDS / Styling Rules
- No inline styles (`style="..."`) — use CSS custom property tokens (`var(--color-*)`, `var(--spacing-*)`)
- No hardcoded colors or spacing values
- Use PDS utility/primitive classes (`.btn-primary`, `.card`, `.flex`, `.grid-*`)
- Use `data-*` enhancements before reaching for web components
- Use `<pds-*>` web components only when no HTML/enhancement alternative exists
