# 04 — Architecture

## Crate graph

```text
pokers-core  (pure Rust: card, evaluate, rng, simulation)
    ▲          ▲
    │          │
 pokers-cli   pokers-wasm ──wasm-bindgen──▶ pkg/ ──▶ @pokers/wasm (pnpm)
                                        │
                                        ▼
                              packages/landing (Next.js static export)
```

- **`pokers-core`** owns everything: `Card`/`Suit` parsing and deck
  helpers (`card.rs`), hand ranking (`evaluate.rs`), the seeded PRNG
  (`rng.rs`), and Monte Carlo equity (`simulation.rs`). No I/O.
- **`pokers-cli`** is a thin clap adapter: parses args, calls core, prints
  tables or `--json`.
- **`pokers-wasm`** is a thin wasm-bindgen adapter: string in → JSON string
  out (`null` on invalid input). `seed < 0` maps to time-based entropy.
- **`packages/landing`** loads `@pokers/wasm` once via `ensureWasm()`
  (`src/app/app/shared.ts`), wraps tool UIs in `WasmGate`, and renders
  results with React state only.

## Key flows

1. **Equity simulation**: validate inputs → build/deal remaining deck →
   for each iteration: sample opponent hole cards + missing board cards,
   `evaluate_best` for hero and each opponent → tally win/tie/loss and
   hand categories → aggregate rates.
2. **WASM bridge**: JS passes card strings; Rust parses via `cards()`,
   runs the same `simulate_equity`, serialises `EquityResult` with
   `serde_json` into a `JsValue` string; JS `JSON.parse`s it.
3. **Build chain**: `make build-wasm` → `cargo build --release --target
wasm32-unknown-unknown` + `wasm-bindgen --target web` → `pkg/` →
   consumed by pnpm workspace as `@pokers/wasm`.

## Determinism

All randomness flows through `pokers-core`'s seeded `Rng`. The CLI default
is entropy; WASM uses `seed_or_entropy` (`seed < 0` → time+counter). Same
seed + same inputs ⇒ identical `EquityResult` everywhere.
