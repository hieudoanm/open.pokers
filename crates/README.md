# crates/

Rust workspace for pokers — all poker logic lives in `pokers-core`; the CLI
and WASM packages are thin adapters over it.

| Crate                          | Package                     | Kind              | Purpose                                                                                                                                        |
| ------------------------------ | --------------------------- | ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| [`pokers-core/`](pokers-core/) | `pokers-core` (lib `poker`) | library           | Cards, deck parsing, seven-card hand evaluation (`evaluate_five`/`evaluate_best`), Monte Carlo equity (`simulate_equity`), fixed-limit playground engine (`game.rs`), deterministic `Rng` |
| [`pokers-cli/`](pokers-cli/)   | `pokers-cli`                | binary            | `pokers` CLI: `equity` and `evaluate` subcommands, human tables or `--json`                                                                    |
| [`pokers-wasm/`](pokers-wasm/) | `pokers-wasm`               | `cdylib` + `rlib` | `wasm-bindgen` exports `equity()`/`evaluate()` and `playground_*()` returning JSON strings; consumed by `packages/apps/desktop/tauri` via pnpm `@open-pokers/wasm`       |

## Dependency direction

```text
pokers-cli ──┐
pokers-wasm ─┼──> pokers-core
```

`pokers-core` has no CLI/browser concerns and stays the single source of
truth for game logic. `pokers-cli` and `pokers-wasm` add no game logic of
their own.

## Commands

```bash
cargo build --workspace
cargo test --workspace
cargo clippy --workspace --all-targets -- -D warnings
cargo fmt --all -- --check

cargo run --release -p pokers-cli -- equity --hero "As Ah" -o 1 -n 10000 --seed 7
make -C pokers-wasm build-wasm   # regenerates gitignored pkg/
```

## Conventions

- Rust 2021 edition; `cargo fmt` (style_edition 2024) + `clippy -D warnings`
  must stay clean.
- Tests live in `tests/` integration suites against the public API — no
  inline `#[cfg(test)]` modules in `src/`.
- `pokers-wasm` needs the `wasm32-unknown-unknown` target and
  `wasm-bindgen-cli` 0.2.130 (auto-installed by its Makefile).
- WASM exports return JSON **strings** (or `null`); `seed < 0` selects
  time-based entropy.
