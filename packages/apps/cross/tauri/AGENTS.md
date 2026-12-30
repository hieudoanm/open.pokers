# AGENTS.md — packages/apps/cross/tauri

pokers desktop app: Next.js 16 + React 19 + Tailwind CSS 4 + daisyUI 5 static
export, packaged with Tauri 2. The equity calculator, hand evaluator, and
fixed-limit playground (`src/components/{EquityTool,EvaluateTool,PlaygroundTool}.tsx`)
run the `@open-pokers/wasm` bindings — all poker and game logic stays in
`pokers-core`.

## Commands

```bash
pnpm install
pnpm dev          # Next.js dev server on :3400 (Tauri devUrl)
pnpm build        # static export -> out/
pnpm lint
pnpm typecheck
pnpm test         # Vitest
pnpm test:coverage
pnpm tauri:dev    # desktop shell
pnpm tauri:build  # desktop bundles
pnpm sync:cards   # copy packages/data/cards -> public/cards/
pnpm e2e:screenshots  # capture production screenshots into screenshots/ (run `pnpm build` first)
```

Rust shell checks: `cd src-tauri && cargo test`, `cargo check`,
`cargo clippy --all-targets -- -D warnings`. `tauri =2.13.1` /
`tauri-build =2.8.1` are pinned exact, matching the sibling desktop Tauri
packages. `src-tauri/` is excluded from the root Cargo workspace and keeps its
own committed `Cargo.lock`. Desktop targets only — no `gen/apple`/`gen/android`.

## Structure

- `src/app/` — App Router: `layout.tsx` (Inter, `pokers-theme` localStorage
  boot script), `page.tsx` (`/` equity tool), `evaluate/page.tsx` (hand
  evaluator), `playground/page.tsx` (fixed-limit table), `globals.css`.
- `src/lib/wasm.ts` — `ensureWasm` loader plus the `EquityResult` /
  `EvaluationResult` types and formatting helpers.
- `src/lib/cards.ts` — shared card constants/helpers (ranks, suits,
  `CardSlot`, random deal, image paths).
- `src/lib/playground.ts` — thin snake_case/camelCase serialization adapter
  over `playground_*` WASM functions. It must not reimplement betting,
  machine-player, street-progression or settlement rules.
- `src/components/` — `AppHeader` (logo + tool nav + theme toggle),
  `EquityTool`, `EvaluateTool`, `PlaygroundTool`,
  `CardSlotPicker`/`CardImage`/`Meter` (shared UI),
  `WasmGate` (loading/error wrapper around WASM init),
  `ThemeToggle` (`pokers-light`/`pokers-dark`).
- `public/cards/` — generated card PNGs synced from `packages/data/cards` by
  `scripts/sync-cards.mjs` (gitignored); `dev`/`build` run the sync and
  auto-build `crates/pokers-wasm/pkg` when missing.
- `src-tauri/` — Tauri 2 shell; `devUrl` is `localhost:3400`,
  `frontendDist` is `../out`, bundle id `io.github.hieudoanm.open.pokers`.

## Conventions

- Keep `output: 'export'` in `next.config.ts`; no server features or API
  routes. `basePath`/`assetPrefix` stay empty — the app is served at root.
- Use `@/*` path aliases, arrow-function components, and daisyUI classes.
- Themes are `pokers-light`/`pokers-dark` using storage key `pokers-theme`
  (same as the landing).
- The WASM engine returns JSON strings parsed via `parseWasm`; seed `< 0`
  selects time-based entropy. Never send card data anywhere — the app is
  fully local.
- Card faces are rank/suit pickers rendering the synced PNGs, not free-form
  text inputs — same rule as the landing.

## Validation

`pnpm lint` + `pnpm typecheck` + `pnpm test:coverage` (80% thresholds) +
`pnpm build` must pass; the build must produce `out/`. For shell changes, also
run `cargo fmt --check`, `cargo clippy --all-targets -- -D warnings`,
`cargo test --lib`, `cargo check`, and
`cargo llvm-cov --lib --summary-only --fail-under-lines 80 --fail-under-functions 80 --fail-under-regions 80`
in `src-tauri`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
