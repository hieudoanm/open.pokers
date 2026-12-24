#!/usr/bin/env bash
# Install pokers CLI (default) or the Pokers desktop app.
#
# Usage:
#   ./scripts/install.sh            # CLI -> ~/.local/bin/pokers
#   ./scripts/install.sh --desktop  # Pokers.app -> /Applications (macOS only)
set -euo pipefail

REPO="hieudoanm/open.pokers"
INSTALL_DIR="${INSTALL_DIR:-$HOME/.local/bin}"
MODE="${POKERS_MODE:-cli}"

for arg in "$@"; do
  case "$arg" in
    --cli)     MODE=cli ;;
    --desktop) MODE=desktop ;;
    -h|--help) sed -n '2,6p' "$0"; exit 0 ;;
    *) echo "error: unknown flag: $arg" >&2; exit 1 ;;
  esac
done

OS="$(uname -s | tr '[:upper:]' '[:lower:]')"
ARCH="$(uname -m)"
case "$ARCH" in
  x86_64 | amd64) ARCH="x86_64" ;;
  arm64 | aarch64) ARCH="aarch64" ;;
esac

if [ "$MODE" = desktop ]; then
  if [ "$OS" != "darwin" ]; then
    echo "error: --desktop is macOS only (Tauri bundles ship as .dmg on macOS)" >&2
    exit 1
  fi
  DMG_URL="https://github.com/${REPO}/releases/latest/download/pokers-macos-${ARCH}.dmg"
  TMP_DMG="$(mktemp -t pokers.XXXXXX).dmg"
  trap 'rm -f "$TMP_DMG"; hdiutil detach /Volumes/Pokers* >/dev/null 2>&1 || true' EXIT
  curl -fsSL --connect-timeout 15 --retry 3 -o "$TMP_DMG" "$DMG_URL"
  hdiutil attach "$TMP_DMG" -nobrowse -quiet
  APP_SRC="$(find /Volumes/Pokers* -maxdepth 1 -name 'Pokers.app' 2>/dev/null | head -n 1 || true)"
  [ -n "$APP_SRC" ] || { echo "error: Pokers.app not found in DMG" >&2; exit 1; }
  DEST=/Applications
  [ -w "$DEST" ] || DEST="$HOME/Applications"
  mkdir -p "$DEST"
  rm -rf "$DEST/Pokers.app"
  cp -R "$APP_SRC" "$DEST/Pokers.app"
  xattr -dr com.apple.quarantine "$DEST/Pokers.app" 2>/dev/null || true
  echo "Pokers.app installed to $DEST/Pokers.app"
  exit 0
fi

echo "Installing pokers..."

case "$OS" in
  linux)  TRIPLE="${ARCH}-unknown-linux-gnu" ;;
  darwin) TRIPLE="${ARCH}-apple-darwin" ;;
  *)      TRIPLE="${ARCH}-pc-windows-msvc" ;;
esac

BINARY_URL="https://github.com/${REPO}/releases/latest/download/cli-pokers-${TRIPLE}"
[[ "$OS" != "linux" && "$OS" != "darwin" ]] && BINARY_URL="${BINARY_URL}.exe"
TMP_BIN="$(mktemp -t pokers.XXXXXX)"
trap 'rm -f "$TMP_BIN"' EXIT

if command -v curl >/dev/null 2>&1; then
  if curl -fsSL --connect-timeout 15 --retry 3 -o "$TMP_BIN" "$BINARY_URL" 2>/dev/null \
      && [ -s "$TMP_BIN" ]; then
    chmod +x "$TMP_BIN"
    mkdir -p "$INSTALL_DIR"
    install -m 0755 "$TMP_BIN" "$INSTALL_DIR/pokers" 2>/dev/null \
      || mv "$TMP_BIN" "$INSTALL_DIR/pokers"
    echo "pokers installed to $INSTALL_DIR/pokers"
    "$INSTALL_DIR/pokers" --version || true
    exit 0
  fi
fi

if ! command -v cargo >/dev/null 2>&1; then
  echo "Rust toolchain not found. Please install Rust from https://rustup.rs"
  exit 1
fi

TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR" "$TMP_BIN"' EXIT
cd "$TMP_DIR"
git clone --depth 1 "https://github.com/${REPO}.git" open.pokers
cd open.pokers
cargo build --release
mkdir -p "$INSTALL_DIR"
install -m 0755 target/release/pokers "$INSTALL_DIR/pokers"
echo "pokers installed to $INSTALL_DIR/pokers"
"$INSTALL_DIR/pokers" --version || true
