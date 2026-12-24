# @open-pokers/desktop-tauri

pokers desktop app — a native Tauri 2 shell around the equity calculator,
hand evaluator, and fixed-limit multiplayer playground. Next.js 16 static
export + React 19 + Tailwind CSS 4 + daisyUI 5, powered by the `@open-pokers/wasm`
WebAssembly bindings: all simulation and game logic runs locally in the
webview, nothing is uploaded.

## Commands

```bash
pnpm install
pnpm dev          # Next.js dev server on :3400
pnpm build        # static export -> out/
pnpm tauri:dev    # run the desktop app (builds the frontend first)
pnpm tauri:build  # release bundles (.app/.dmg on macOS)
pnpm e2e:capture  # headless screenshots -> e2e/screenshots/{light,dark}/
```

## Structure

- `src/app/` — App Router: layout (theme boot), `/` equity simulator,
  `/evaluate` hand evaluator, `/playground` fixed-limit table.
- `src/components/` — `EquityTool`, `EvaluateTool`, `PlaygroundTool`,
  `WasmGate`, `ThemeToggle`.
- `src/lib/wasm.ts` — WASM loader, result types, formatting helpers.
- `src/lib/playground.ts` — thin casing/serialization adapter over the
  `playground_*` WASM exports; game rules stay in `pokers-core`.
- `public/cards/` — card PNGs synced from `packages/data/cards`.
- `src-tauri/` — Tauri 2 Rust shell (`pokers-desktop`).

See [`AGENTS.md`](AGENTS.md) for conventions and validation.
