#!/bin/sh
# Build pokers from source and install the CLI to ~/.local/bin.
#
# Usage:
#   ./scripts/install-local.sh             # release CLI -> ~/.local/bin/pokers
#   ./scripts/install-local.sh --desktop   # also build the Tauri desktop app
#   ./scripts/install-local.sh --landing   # also build the landing static export
set -eu

cd "$(dirname "$0")/.."

MODE=cli
for arg in "$@"; do
  case "$arg" in
    --desktop) MODE=desktop ;;
    --landing) MODE=landing ;;
    -h|--help) sed -n '2,7p' "$0"; exit 0 ;;
    *) echo "error: unknown flag: $arg" >&2; exit 1 ;;
  esac
done

cargo build --release -p pokers-cli
mkdir -p "$HOME/.local/bin"
cp target/release/pokers "$HOME/.local/bin/pokers"
echo "installed pokers → $HOME/.local/bin/pokers"
echo "ensure $HOME/.local/bin is on your PATH"

if [ "$MODE" = desktop ]; then
  command -v pnpm >/dev/null 2>&1 || {
    echo "error: pnpm is required for the desktop app" >&2
    exit 1
  }
  pnpm install --frozen-lockfile
  pnpm --filter @open-pokers/desktop-tauri tauri:build
  APP_BUNDLE="packages/apps/desktop/tauri/src-tauri/target/release/bundle/macos/Pokers.app"
  DMG="$(ls packages/apps/desktop/tauri/src-tauri/target/release/bundle/dmg/*.dmg 2>/dev/null | head -n 1 || true)"
  if [ -d "$APP_BUNDLE" ]; then
    DEST=/Applications
    [ -w "$DEST" ] || DEST="$HOME/Applications"
    mkdir -p "$DEST"
    rm -rf "$DEST/Pokers.app"
    cp -R "$APP_BUNDLE" "$DEST/Pokers.app"
    echo "installed Pokers.app → $DEST/Pokers.app"
  fi
  [ -n "$DMG" ] && echo "DMG → $DMG"
fi

if [ "$MODE" = landing ]; then
  pnpm install --frozen-lockfile
  pnpm -C packages/landing build
  echo "landing export → packages/landing/out"
fi
