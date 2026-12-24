#!/usr/bin/env bash
# ci.sh — local reproduction of the quality jobs in ci-cli, ci-landing and
# ci-desktop (release packaging/matrix jobs are intentionally excluded).
set -euo pipefail
cd "$(dirname "$0")/.."

echo "== rust fmt =="
cargo fmt --all -- --check

echo "== rust clippy =="
cargo clippy --workspace --all-targets -- -D warnings

echo "== rust test =="
cargo test --workspace

echo "== wasm target check =="
cargo check -p pokers-wasm --target wasm32-unknown-unknown

echo "== wasm pkg =="
make wasm

echo "== install workspace dependencies =="
pnpm install --frozen-lockfile

echo "== web typecheck =="
pnpm typecheck

echo "== web lint =="
pnpm lint

echo "== web test =="
pnpm test

echo "== desktop coverage =="
pnpm -C packages/apps/desktop/tauri test:coverage

echo "== web static builds =="
pnpm build

echo "== tauri shell fmt =="
cargo fmt --manifest-path packages/apps/desktop/tauri/src-tauri/Cargo.toml --check

echo "== tauri shell clippy =="
cargo clippy --manifest-path packages/apps/desktop/tauri/src-tauri/Cargo.toml --all-targets -- -D warnings

echo "== tauri shell test =="
cargo test --manifest-path packages/apps/desktop/tauri/src-tauri/Cargo.toml --lib

echo "== tauri shell coverage =="
cargo llvm-cov --manifest-path packages/apps/desktop/tauri/src-tauri/Cargo.toml --lib --summary-only \
  --fail-under-lines 80 --fail-under-functions 80 --fail-under-regions 80

echo "== tauri shell check =="
cargo check --manifest-path packages/apps/desktop/tauri/src-tauri/Cargo.toml

echo "ci.sh: all checks passed"
