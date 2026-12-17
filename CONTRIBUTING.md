# Contributing

## Checks

```bash
cargo fmt --all -- --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
pnpm install
pnpm --filter @pokers/wasm run build:wasm
pnpm --filter @pokers/landing lint
pnpm --filter @pokers/landing typecheck
pnpm --filter @pokers/landing build
```

## Conventions

- Keep poker logic in `pokers-core`; CLI and WASM are adapters.
- Use Conventional Commits when commit hooks are installed.
- Keep CLI demo output in the README and landing page synchronized with real output.
