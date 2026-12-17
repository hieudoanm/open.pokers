#!/bin/sh
# Build pokers from source and install the CLI to ~/.local/bin.
#
# Usage:
#   ./scripts/install-local.sh            # release CLI -> ~/.local/bin/pokers
#   ./scripts/install-local.sh --wasm     # also build the WASM pkg for the landing
#   ./scripts/install-local.sh --landing  # also build the landing static export
set -eu

cd "$(dirname "$0")/.."

MODE=cli
for arg in "$@"; do
  case "$arg" in
    --wasm)    MODE=wasm ;;
    --landing) MODE=landing ;;
    -h|--help) sed -n '2,8p' "$0"; exit 0 ;;
    *) echo "error: unknown flag: $arg" >&2; exit 1 ;;
  esac
done

cargo build --release -p pokers-cli
mkdir -p "$HOME/.local/bin"
cp target/release/pokers "$HOME/.local/bin/pokers"
echo "installed pokers → $HOME/.local/bin/pokers"
echo "ensure $HOME/.local/bin is on your PATH"

if [ "$MODE" != cli ]; then
  make wasm
fi

if [ "$MODE" = landing ]; then
  pnpm install --frozen-lockfile
  pnpm -C packages/landing build
  echo "landing export → packages/landing/out"
fi
