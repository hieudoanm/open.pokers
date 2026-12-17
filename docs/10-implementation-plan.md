# 10 — Implementation plan

## Done

- `pokers-core`: card parsing, 7-card evaluator, seeded RNG, Monte Carlo
  equity with category breakdown.
- `pokers-cli`: `equity`/`evaluate` subcommands, table + `--json` output.
- `pokers-wasm`: `equity()`/`evaluate()` exports, JSON-string contract,
  entropy seeding for `seed < 0`.
- `packages/landing`: marketing home, `/app/` tool index, `/app/equity/`
  calculator with `WasmGate`, sitemap, static export config.
- Repo scaffolding: pnpm+turbo workspace, husky/commitlint/lint-staged,
  renovate, Makefile, CI (rust-quality, audit, cli-build/release, landing build+deploy).

## Next

- More poker tools in `POKER_TOOLS` (pot odds, range-vs-range, hand
  strength explorer).
- Equity-vs-range input mode (named ranges or hand-class percentages).
- e2e coverage for the equity tool (Playwright).
- CLI `--opponents` range presets / villain profiles.
