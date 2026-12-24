# 12 — Operations

## Daily dev loop

```bash
make ci            # full local CI reproduction (scripts/ci.sh)
make test          # cargo test --workspace
make wasm          # rebuild crates/pokers-wasm/pkg
make run ARGS="equity --hero 'As Ah' -n 10000"   # cargo run --release -- …

pnpm install       # once per clone / after dep changes
pnpm dev           # turbo dev — landing on :3000
pnpm --filter @open-pokers/landing dev   # landing only
```

## Fresh clone checklist

1. `pnpm install` — links `@open-pokers/wasm` (`crates/pokers-wasm`).
2. `make wasm` — produces `pkg/` (gitignored; needs `wasm32` target +
   `wasm-bindgen-cli`, auto-installed by the Makefile). The landing
   `dev`/`build` scripts also do this automatically when `pkg/` is
   missing.
3. `pnpm dev` / `pnpm build`.

## Troubleshooting

- **`@open-pokers/wasm` resolves but `init()` fails in the desktop app** — stale
  `pkg/`; run `make wasm` to regenerate.
- **`wasm-bindgen` version mismatch errors** — CLI and crate versions must
  match (0.2.130); reinstall with
  `cargo install wasm-bindgen-cli --version 0.2.130 --locked`.
- **Landing 404s assets in dev** — expected: `basePath` is empty in dev,
  `/open.pokers` only in production builds.
- **`pnpm install --frozen-lockfile` fails in CI** — regenerate
  `pnpm-lock.yaml` locally with `pnpm install` and commit it.

## Hooks & commits

- `pre-commit`: lint-staged → prettier (web files) / `rustfmt`
  (`*.rs`).
- `commit-msg`: commitlint Conventional Commits.
- `prepare`: `husky` installs hooks on `pnpm install`.
