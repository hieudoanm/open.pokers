# 01 — Requirements

## Functional

- Parse card strings in `"As,Kh"` / `"As Kh"` form; ranks `2`–`9`, `T`, `J`,
  `Q`, `K`, `A`; suits `c d h s` (case-insensitive).
- Evaluate the best five-card hand from 5–7 cards; return category and
  score with tie-breakers.
- Simulate showdown equity for a hero hand (exactly 2 cards) against 1–9
  opponents with random hole cards, on a board of 0–5 known cards.
- Report wins, ties, losses, win/tie/loss rates, equity (ties count
  fractionally), and a per-category breakdown.
- Accept an optional seed for fully deterministic output; without one, use
  time-based entropy.
- Expose the same engine to the CLI, WASM, and the browser tool.

## Non-functional

- `pokers-core` has zero I/O and zero platform dependencies — pure logic,
  `serde` only.
- WASM exports must stay small and JSON-serialisable.
- Simulation must be fast enough for 50k+ iterations in the browser
  (release WASM) and the CLI.
- All public behaviour is reproducible: same inputs + same seed → same
  `EquityResult` on every platform.

## Constraints

- Rust 2021 workspace, `clippy -D warnings` clean.
- Landing is a static export — no server runtime, no API routes.
