# cards

PNG card assets for the drive project — rendered playing card or UI card
images used in drive's visual interfaces.

## Purpose

Stores PNG-format card imagery used by drive applications — game cards,
UI cards, or collectible card representations.

## Conventions

- PNG files are generated assets — do not edit by hand
- Source SVGs (if any) live in a sibling `svg/` directory
- Regenerate via the project's asset pipeline

## Commands

```bash
# Regenerate assets as part of the drive workflow
cargo build
cargo test
```

See the root [`AGENTS.md`](../../../../../AGENTS.md) if present for
workspace conventions.