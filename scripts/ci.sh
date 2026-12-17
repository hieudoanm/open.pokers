#!/usr/bin/env bash
# ci.sh — local reproduction of .github/workflows/ci.yaml
set -euo pipefail
cd "$(dirname "$0")/.."

echo "== fmt =="
cargo fmt --all -- --check

echo "== clippy =="
cargo clippy --workspace --all-targets -- -D warnings

echo "== test =="
cargo test --workspace

echo "== wasm check =="
cargo check -p pokers-wasm --target wasm32-unknown-unknown

echo "== wasm pkg =="
make wasm

echo "== landing =="
pnpm install --frozen-lockfile
pnpm -C packages/landing typecheck
pnpm -C packages/landing lint
pnpm -C packages/landing test
pnpm -C packages/landing build

echo "ci.sh: all checks passed"
