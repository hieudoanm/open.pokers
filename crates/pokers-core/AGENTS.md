# AGENTS.md — crates/pokers-core (`poker`)

Cards, Texas hold'em hand evaluation, deterministic SplitMix64 RNG and Monte
Carlo equity simulation. All poker logic lives here; CLI and WASM are adapters.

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
