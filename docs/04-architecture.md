# 04 — Architecture

## Crate graph

```text
pokers-core  (pure Rust: card, evaluate, rng, simulation, game)
    ▲          ▲
    │          │
 pokers-cli   pokers-wasm ──wasm-bindgen──▶ pkg/ ──▶ @open-pokers/wasm (pnpm)
                                                     │
                                                     ▼
                                    packages/apps/desktop/tauri
                                    (Next.js static export + Tauri)
```

- **`pokers-core`** owns everything: `Card`/`Suit` parsing and deck
  helpers (`card.rs`), hand ranking (`evaluate.rs`), the seeded PRNG
  (`rng.rs`), Monte Carlo equity (`simulation.rs`), and the fixed-limit
  playground table engine (`game.rs`). No I/O.
- **`pokers-cli`** is a thin clap adapter: parses args, calls core, prints
  tables or `--json`.
- **`pokers-wasm`** is a thin wasm-bindgen adapter: string in → JSON string
  out (`null` on invalid input). `seed < 0` maps to time-based entropy. It
  exposes both the equity/evaluation APIs and stateless `playground_*` game
  transitions.
- **`packages/apps/desktop/tauri`** loads `@open-pokers/wasm` once via
  `ensureWasm()` (`src/lib/wasm.ts`), wraps tools in `WasmGate`, and renders
  results with React state inside the Tauri webview. `src/lib/playground.ts`
  is only a casing/serialization adapter around the core game state machine.
- **`packages/landing`** is marketing only — no WASM, no tool routes.

## Key flows

1. **Equity simulation**: validate inputs → build/deal remaining deck →
   for each iteration: sample opponent hole cards + missing board cards,
   `evaluate_best` for hero and each opponent → tally win/tie/loss and
   hand categories → aggregate rates.
2. **Playground hand**: `create_game` deals a shuffled deck and blinds →
   `perform_action` validates and applies fold/check/call/bet/raise →
   `perform_machine_action` scores the acting computer's hand with core
   evaluation and chooses an action using the same deterministic RNG stream →
   streets advance when all active players have matched the current bet →
   the river settles through `evaluate_best`, including split pots.
3. **WASM bridge**: JS passes card strings or serialized `GameState`; Rust
   parses/validates the input, runs core logic, serialises the result with
   `serde_json` into a `JsValue` string; JS `JSON.parse`s it. The frontend
   passes the returned state back into the next transition — there is no
   hidden global table state in WASM.
4. **Build chain**: `make build-wasm` → `cargo build --release --target
   wasm32-unknown-unknown` + `wasm-bindgen --target web` → `pkg/` →
   consumed by pnpm workspace as `@open-pokers/wasm`.

## Determinism

All randomness flows through `pokers-core`'s seeded `Rng`. The CLI default
is entropy; WASM uses `seed_or_entropy` (`seed < 0` → time+counter). Same
seed + same inputs ⇒ identical `EquityResult` or table stream everywhere.
`GameState.rng_state` is serialized as a decimal string because JavaScript
numbers cannot represent every `u64` exactly.
