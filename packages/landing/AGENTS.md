# AGENTS.md — packages/landing

Next.js marketing site + browser poker tools for `pokers` → GitHub Pages
(`https://hieudoanm.github.io/pokers/`).

## Commands

```bash
pnpm install
pnpm run dev        # http://localhost:3000 (basePath only in production)
pnpm run build      # static export → out/
pnpm run lint
pnpm run typecheck
pnpm run test       # vitest
```

`dev`/`build` sync card PNGs from `packages/data/cards` into the
gitignored `public/cards/` directory and auto-run
`pnpm --filter @pokers/wasm build:wasm` when
`crates/pokers-wasm/pkg/pokers_wasm.js` is missing.

## Structure

- `src/app/` — routes: `/` (marketing), `/app/` (tool index),
  `/app/equity/` (equity calculator), `sitemap.ts`
- `src/app/app/shared.ts` — WASM loader (`ensureWasm`), `EquityResult` /
  `EvaluationResult` types, `parseWasm`, `cardTokens`, `formatPercent`,
  `categoryLabel`, `errorMessage`
- `src/components/molecules/` — Hero, Navbar, Features, Terminal, CTA,
  Footer, SectionHead, ThemeToggle
- `src/components/poker-tools/` — `POKER_TOOLS` registry (`index.ts`),
  `equity.tsx` (the tool UI), `shared.tsx` (`WasmGate` loading/error wrapper)
- `src/test-stubs/` — `next/font/google` stub for vitest
- `scripts/sync-cards.mjs` — copies canonical card PNGs from
  `packages/data/cards/{C,D,H,S}` to generated `public/cards/`

## Conventions

- Arrow functions only; `FC` type for components; `@/*` path alias.
- Client components (`'use client'`) for anything touching WASM — the
  equity tool calls `equity()`/`evaluate()` from `@pokers/wasm`, which
  returns JSON strings parsed via `parseWasm`.
- Wrap WASM-dependent UI in `WasmGate` so the page renders a loading
  spinner until `ensureWasm()` resolves.
- DaisyUI 5 component classes; Tailwind 4 utilities; `react-icons/pi`.
- Hero and board cards are picked with rank/suit select pairs. Never turn
  them back into free-form text inputs; selected cards use the synced PNGs.
- `output: "export"` must stay; `basePath`/`assetPrefix` are `/pokers` in
  production only (`next.config.ts` keys off `NODE_ENV`).
- Vitest coverage thresholds are 80% across the board
  (`vitest.config.ts`) — keep tests alongside new components.

## Validation

`pnpm run lint` + `pnpm run typecheck` + `pnpm run test` +
`pnpm run build` (static export must produce `out/`).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
