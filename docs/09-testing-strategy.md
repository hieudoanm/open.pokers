# 09 — Testing strategy

## Rust (`cargo test --workspace`)

- `pokers-core`: unit tests inline in each module — parser edge cases,
  every hand category incl. wheel straight and tie-breakers, RNG
  determinism, equity sanity bounds.
- `pokers-cli`: `tests/` integration tests over the binary.
- `pokers-wasm`: `#[cfg(test)]` tests link the `rlib` natively — e.g.
  `seeded_equity_is_deterministic`, `invalid_input_errors`.

## Landing (`vitest run`, jsdom)

- Component/page render tests under `src/**/__tests__/`.
- `vitest.setup.ts` stubs `IntersectionObserver`, `matchMedia`,
  `ResizeObserver`; `src/test-stubs/next-font-google.ts` stubs fonts.
- Coverage thresholds 80% (lines/functions/branches/statements) via
  `test:coverage`.

## Determinism as a test

Seeded simulation is the core correctness property: identical inputs +
seed must produce identical `EquityResult`. Tests assert this explicitly
in both `pokers-core`/`pokers-wasm` rather than relying on snapshots.

## Manual / smoke

- `make ci` / `scripts/ci.sh` reproduces the full CI pipeline locally.
- CLI smoke: `pokers --help`, `pokers equity --hero "As Ah" -n 1000`.
- Browser smoke: `/app/equity/` with default inputs should return a
  result without console errors.
