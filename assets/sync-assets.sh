#!/usr/bin/env bash
# Sync canonical branding SVGs into packages/landing/public/.
#
#   assets/branding/svg/logo.svg    -> public/logo.svg
#   assets/branding/svg/favicon.svg -> public/favicon.svg
#   assets/branding/svg/og.svg      -> public/og/og.svg + public/og/og.png (1200x630)
#
# Requires rsvg-convert (librsvg). No-op when the repo has no
# packages/landing/public directory.

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BRANDING_SVG="$REPO_ROOT/assets/branding/svg"
PUBLIC_DIR="$REPO_ROOT/packages/landing/public"

if [ ! -d "$PUBLIC_DIR" ]; then
  echo "no packages/landing/public — nothing to sync"
  exit 0
fi

command -v rsvg-convert >/dev/null 2>&1 || {
  echo "rsvg-convert is required but not installed" >&2
  echo "  macOS:  brew install librsvg" >&2
  echo "  Debian: sudo apt-get install librsvg2-bin" >&2
  echo "  Arch:   sudo pacman -S librsvg" >&2
  exit 1
}

if [ -f "$BRANDING_SVG/logo.svg" ]; then
  cp "$BRANDING_SVG/logo.svg" "$PUBLIC_DIR/logo.svg"
  echo "synced logo.svg"
fi

if [ -f "$BRANDING_SVG/favicon.svg" ]; then
  cp "$BRANDING_SVG/favicon.svg" "$PUBLIC_DIR/favicon.svg"
  echo "synced favicon.svg"
fi

if [ -f "$BRANDING_SVG/og.svg" ]; then
  mkdir -p "$PUBLIC_DIR/og"
  cp "$BRANDING_SVG/og.svg" "$PUBLIC_DIR/og/og.svg"
  rsvg-convert -w 1200 -h 630 -o "$PUBLIC_DIR/og/og.png" "$BRANDING_SVG/og.svg"
  echo "synced og.svg + rendered og.png (1200x630)"
fi
