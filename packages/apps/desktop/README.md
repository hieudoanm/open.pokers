# packages/apps/desktop

Native desktop apps for `pokers`. Currently one implementation:

## `tauri/` — `@open-pokers/desktop-tauri`

Next.js 16 static export + React 19 + Tailwind CSS 4 + daisyUI 5, packaged
with Tauri 2. Hosts the poker tools — the equity simulator (`/`), hand
evaluator (`/evaluate`), and fixed-limit multiplayer playground
(`/playground`) — running the `@open-pokers/wasm` WebAssembly bindings over
`pokers-core`. All simulation and game logic runs locally in the webview;
nothing is uploaded.

```bash
cd packages/apps/desktop/tauri
pnpm install
pnpm dev          # Next.js dev server on :3400
pnpm tauri:dev    # run the desktop app
pnpm tauri:build  # release bundles (.app/.dmg on macOS)
```

- `src/app/` — App Router: `/` equity simulator, `/evaluate` hand evaluator,
  `/playground` fixed-limit table
- `src/components/` — `EquityTool`, `EvaluateTool`, `PlaygroundTool`,
  `AppHeader`, `CardSlotPicker`/`CardImage`/`Meter`, `WasmGate`, `ThemeToggle`
- `src/lib/` — `wasm.ts` (`ensureWasm`, result types), `cards.ts` (shared
  card helpers), `playground.ts` (thin WASM state adapter)
- `public/cards/` — card PNGs synced from `packages/data/cards` (generated,
  gitignored)
- `src-tauri/` — Tauri 2 shell; bundle id `io.github.hieudoanm.open.pokers`,
  standalone crate excluded from the Cargo workspace

See `tauri/README.md` and `tauri/AGENTS.md` for details.
