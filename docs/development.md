# Development

## Rust

```bash
cargo fmt --all
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
cargo build --release
```

Crates:

- `pokers-core` (`lib` name `poker`) owns all cards, evaluation and simulation logic.
- `pokers-cli` formats and dispatches commands only.
- `pokers-wasm` is a thin JSON-string wasm-bindgen adapter.

## WebAssembly

```bash
pnpm --filter @open-pokers/wasm run build:wasm
# or
cd crates/pokers-wasm && make build-wasm
```

This writes the generated, gitignored package to `crates/pokers-wasm/pkg/`.
Rebuild it after changing core or wasm code before running the landing page.

## Landing page

Node `26.15.0` and pnpm `12` are expected.

```bash
pnpm install
pnpm --filter @open-pokers/landing lint
pnpm --filter @open-pokers/landing typecheck
pnpm --filter @open-pokers/landing build
```

The Next.js static export lands in `packages/landing/out/`. Production uses
`basePath` and `assetPrefix` `/open.pokers` for GitHub Pages.
