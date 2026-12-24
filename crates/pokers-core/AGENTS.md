# AGENTS.md — crates/pokers-core (`poker`)

Cards, Texas hold'em hand evaluation, deterministic SplitMix64 RNG, Monte
Carlo equity simulation, and the fixed-limit multiplayer playground engine.
All poker logic lives here; CLI and WASM are adapters.

## Commands

```bash
cargo test -p pokers-core
cargo clippy -p pokers-core --all-targets -- -D warnings
cargo fmt -p pokers-core -- --check
```

## Conventions

- Lib name is `poker`; package name is `pokers-core`.
- Errors are `Result<_, String>`.
- The same seed must produce the same simulation on every platform.
- `equity` is expected pot share; tied pots count fractionally.
- `game.rs` owns playground rules: table creation, blinds, fixed-limit betting,
  street progression, machine-player decisions, pot settlement and stack rebuys.
  Frontend code must treat `GameState` as opaque state to round-trip, not as a
  place to reimplement rules.
- `GameState.rng_state` serializes as a decimal string to survive JavaScript's
  floating-point JSON representation without precision loss.
- Tests are integration tests under `tests/` — no inline `#[cfg(test)]` modules.
