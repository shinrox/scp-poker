# Tech Stack

## Runtime & Language
- **Vanilla JavaScript (ESM)** — `"type": "module"`, no TypeScript
- **Lit 3** — web component base class (`LitElement`) and templating (`html`, `css` tagged templates)
- **@lit/context** — context API for cross-component state sharing
- **@lit-labs/router** — client-side routing
- **@virtualstate/navigation** — Navigation API polyfill
- **pokersolver** — poker hand evaluation library
- **pure-web** — Pure Web platform utilities

## Design System
- **@pure-ds/core (PDS)** — Pure Design System; all UI must use PDS tokens, utility classes, and web components.
  - PDS components are lazy-loaded from `/assets/pds/components/` — never import or bundle them manually.
  - Import path alias: `#pds` → `@pure-ds/core`, `#pds/lit` → `@pure-ds/core/lit`
  - Design tokens drive all color, spacing, and typography — no inline styles or hardcoded values.
  - Use `PDS.ask()` and `PDS.toast()` instead of native `alert()`/`confirm()`/`prompt()`.

## Build System
- **Vite** — dev server and production bundler
  - Babel plugin: legacy decorators + class-properties (required for Lit decorators)
  - commonjs plugin: handles mixed ESM/CJS modules
  - basicSsl plugin: HTTPS in dev
  - `pds:build` runs before `vite build` to compile PDS config
- **Babel** — transpiles decorators and class properties

## Testing
- **@web/test-runner** — test runner with coverage; test files in `test/**/*.test.js`
- **@open-wc/testing** — testing helpers for web components

## Linting & Formatting
- **ESLint** — `@open-wc` + `prettier` configs; extends `@open-wc/eslint-config`
- **Prettier** — single quotes, no arrow-function parens
- **Husky + lint-staged** — runs `eslint --fix` and `prettier --write` on staged `.js` files pre-commit

## Common Commands

```bash
npm run dev          # Start Vite dev server (HTTPS)
npm run build        # Build PDS config then Vite production build
npm run preview      # Preview production build locally
npm start            # Start @web/dev-server (legacy, port 8000)

npm run test         # Run tests once with coverage
npm run test:watch   # Run tests in watch mode

npm run lint         # ESLint + Prettier check
npm run format       # ESLint + Prettier auto-fix

npm run pds:build    # Rebuild PDS CSS from pds.config.js
npm run analyze      # Generate custom-elements.json manifest
```

## Browser Targets
Defaults, no IE 11, Safari ≥ 13.
