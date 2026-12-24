# 09 — Testing strategy

## Rust (`cargo test --workspace`)

- `pokers-core`: integration tests under `tests/` — parser edge cases,
  every hand category incl. wheel straight and tie-breakers, RNG
  determinism, equity sanity bounds, fixed-limit betting caps, street
  progression, showdown settlement, dealer rotation/rebuy and full-precision
  RNG-state serialization.
- `pokers-cli`: `tests/` integration tests over the binary.
- `pokers-wasm`: `tests/` integration tests link the `rlib` natively — e.g.
  `seeded_equity_is_deterministic`, `invalid_input_errors`, and playground
  state round-trips.

## Desktop app and landing (`vitest run`, jsdom)

- Component/page render tests under `src/**/__tests__/`.
- `vitest.setup.ts` stubs `IntersectionObserver`, `matchMedia`,
  `ResizeObserver`; `src/test-stubs/next-font-google.ts` stubs fonts.
- Desktop playground tests instantiate the real WASM module synchronously and
  exercise the actual Rust engine rather than mocking game rules.
- Coverage thresholds 80% (lines/functions/branches/statements) via
  `test:coverage`.

## Determinism as a test

Seeded simulation is the core correctness property: identical inputs +
seed must produce identical `EquityResult`. Tests assert this explicitly
in both `pokers-core`/`pokers-wasm` rather than relying on snapshots.

## Manual / smoke

- `make ci` / `scripts/ci.sh` reproduces the full CI pipeline locally.
- CLI smoke: `pokers --help`, `pokers equity --hero "As Ah" -n 1000`.
- Desktop smoke: launch `pokers-desktop`, run the equity tool with
  default inputs — it should return a result without console errors.
