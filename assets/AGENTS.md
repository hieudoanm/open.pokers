# AGENTS.md — assets

Rules for working in `assets/`.

## Structure

- `branding/svg/*.svg` — canonical sources: `logo.svg`, `favicon.svg`, `og.svg`
- `branding/png/` — generated output (never edit PNGs directly)
- `svg-to-png.sh`, `sync-assets.sh` — regeneration scripts

## Commands

```bash
./assets/svg-to-png.sh    # regenerate branding/png/ (requires rsvg-convert)
./assets/sync-assets.sh   # copy branding into packages/landing/public/
```

## Conventions

- SVGs are the sources of truth; PNGs are generated — after editing an SVG, run
  `svg-to-png.sh`, and `sync-assets.sh` too if it feeds the app.
- `sync-assets.sh` maps `logo.svg`/`favicon.svg` → `public/` root and
  `og.svg` → `public/og/og.svg` + rendered `og.png` (1200×630).
- Palette is light to match the `pokers-light`/`pokers-dark` DaisyUI themes:
  white-ish tile/background (`#FFFFFF`/`#F8FAFC`) with a black-ish mark and
  text (`#101828`/`#0F172A`).
- `og.svg` is a 1280×640 viewBox rendered at 1200×630; keep text inside the
  safe margins.

## Validation

Regenerated PNGs committed alongside the SVG change; `packages/landing/public/`
assets in sync after `sync-assets.sh`.

## Brand mark

- The logo/favicon glyph must come from a **`react-icons/pi` (Phosphor) icon
  SVG** — the same icon set the landing page uses — not a hand-drawn path.
  `PiPokerChip` is the current mark; keep the tile styling when swapping glyphs.
