# 00 — Overview

## What it is

`pokers` is a Texas hold'em toolkit built around a single deterministic Rust
engine (`pokers-core`). The same code powers three surfaces:

- **`pokers` CLI** (`crates/pokers-cli`) — terminal equity estimates and hand
  evaluation, human-readable tables or `--json`.
- **`@pokers/wasm`** (`crates/pokers-wasm`) — the engine compiled to
  WebAssembly, consumed as a pnpm workspace package.
- **Landing site** (`packages/landing`) — Next.js static export on GitHub
  Pages with a browser equity calculator at `/app/equity/`.

## Why

- One engine, three front-ends — no duplicated game logic anywhere.
- Deterministic seeded simulation makes results reproducible and auditable:
  the same seed produces the same stream on CLI, WASM, and browser.
- Everything runs client-side; no card data ever leaves the machine.

## Current scope

- Heads-up to 9-way Monte Carlo equity (win/tie/loss + expected pot share).
- Best five-card evaluation from 5–7 cards with full tie-breakers.
- Preflop through river board states.

## Non-goals (for now)

- Opponent modelling (ranges, population tendencies).
- Pot-odds / expected-value calculations — equity only.
- Other poker variants (Omaha, stud, …).
