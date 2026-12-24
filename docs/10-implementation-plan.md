# 10 — Implementation plan

## Done

- `pokers-core`: card parsing, 7-card evaluator, seeded RNG, Monte Carlo
  equity with category breakdown.
- `pokers-cli`: `equity`/`evaluate` subcommands, table + `--json` output.
- `pokers-core`: fixed-limit multiplayer playground engine with machine
  players, pot settlement and serializable deterministic state.
- `pokers-wasm`: `equity()`/`evaluate()` and `playground_*()` exports,
  JSON-string contract, entropy seeding for `seed < 0`.
- `packages/apps/desktop/tauri`: equity calculator, hand evaluator and
  playground with `WasmGate`, Next.js static export + Tauri 2 shell.
- `packages/landing`: marketing home, sitemap, static export config.
- Repo scaffolding: pnpm+turbo workspace, husky/commitlint/lint-staged,
  renovate, Makefile, CI (rust-quality, audit, cli-build/release, landing build+deploy).

## Next

- More poker tools in the desktop app (pot odds, range-vs-range, hand
  strength explorer).
- Equity-vs-range input mode (named ranges or hand-class percentages).
- e2e coverage for the equity tool (Playwright/Tauri driver).
- CLI `--opponents` range presets / villain profiles.
