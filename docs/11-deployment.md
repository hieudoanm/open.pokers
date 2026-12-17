# 11 — Deployment

## Landing → GitHub Pages

- `packages/landing` builds a static export (`output: "export"`) into
  `out/`; `basePath`/`assetPrefix` are `/pokers` in production
  (`NODE_ENV=production`), empty in dev.
- CI job `landing-build` (ubuntu): Rust toolchain (wasm32 target) →
  `wasm-bindgen-cli` (cached) → `make -C crates/pokers-wasm build-wasm` →
  pnpm install → landing typecheck/lint/test/build →
  `actions/upload-pages-artifact` (`packages/landing/out`).
- CI job `landing-deploy`: `actions/deploy-pages` on `master` pushes,
  `github-pages` environment.
- Live URL: <https://hieudoanm.github.io/pokers/> (equity tool at
  `/pokers/app/equity/`).

## CLI / WASM

- `cli-build` runs on pushes to `master` across Linux (x86_64/aarch64),
  macOS (Apple Silicon/Intel) and Windows (x86_64/aarch64), smoke-tests
  `pokers --help`, and uploads `cli-pokers-<target>` artifacts.
- The `release` job on `master` downloads those artifacts and recreates the
  rolling `latest` GitHub release using `RELEASE.md` as the release notes;
  `scripts/install.sh` downloads those assets and falls back to building
  from source when no release asset is available.
- `make install` / `scripts/install-local.sh` installs from the local
  working tree.

## Other CI jobs

- `rust-quality`: `cargo fmt --check`, `clippy -D warnings`,
  `cargo test --workspace`, wasm32 `cargo check`.
- `cli-audit`: `rustsec/audit-check` over the locked dependency tree.
- Renovate keeps dependencies pinned (`renovate.json`,
  `rangeStrategy: pin`).
