# Contributing

## Checks

```bash
cargo fmt --all -- --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
pnpm install
pnpm --filter @open-pokers/wasm run build:wasm
pnpm --filter @open-pokers/landing lint
pnpm --filter @open-pokers/landing typecheck
pnpm --filter @open-pokers/landing build
```

## Conventions

- Keep poker logic in `pokers-core`; CLI and WASM are adapters.
- Use Conventional Commits when commit hooks are installed.
- Keep CLI demo output in the README and landing page synchronized with real output.
