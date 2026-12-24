# pokers-wasm

WebAssembly bindings for `pokers-core`, consumed by the desktop app through
the pnpm package `@open-pokers/wasm` (`workspace:*`). `crate-type = ["cdylib",
"rlib"]` — `cdylib` for the wasm artifact, `rlib` so Rust consumers and tests
can link it natively.

## Exports

All exported functions return JSON **strings** (or `null` on invalid input).
Card inputs are comma/space-separated (`"As,Kh"`).

```ts
import {
  equity,
  evaluate,
  playground_action,
  playground_create,
} from '@open-pokers/wasm';

equity('As,Ah', 'Kh,Qh,2c', 3, 10_000, 7n); // EquityResult JSON or null
evaluate('As Ks Qs Js Ts 9c 8d');          // HandValue JSON or null

const table = playground_create(3, -1n);   // GameState JSON or null
const next = playground_action(table, 0, 'call');
```

- `equity(hero, board, opponents, iterations, seed)` — Monte Carlo showdown
  equity. `hero` must contain two cards; `board` may be empty or hold up to
  five cards. `seed < 0` selects time-based entropy (`seed_or_entropy`); on
  wasm32 the seed mixes `Date.now()` with an atomic counter.
- `evaluate(cards)` — best five-card hand in five to seven cards.
- `playground_config()` — fixed-limit rule configuration (player bounds,
  blinds, stack and betting cap).
- `playground_create(computerPlayers, seed)` — create a fixed-limit table for
  one human plus 1–9 computers.
- `playground_next_hand(state)` — deal the next hand from a serialized state.
- `playground_available_actions(state, playerIndex)` — legal action envelope.
- `playground_action(state, playerIndex, action)` — apply
  `fold`/`check`/`call`/`bet`/`raise`.
- `playground_machine_action(state)` — choose and apply the acting computer's
  action.
- `playground_pot_total(state)` — pot plus outstanding street bets.

Playground calls are stateless: callers serialize the returned `GameState` and
pass that exact state back into the next transition. `rng_state` is encoded as
a decimal string so JavaScript does not lose 64-bit precision.

## Build

```bash
make -C crates/pokers-wasm build-wasm   # or: pnpm --filter @open-pokers/wasm build:wasm
```

Requires the `wasm32-unknown-unknown` Rust target (declared in
`rust-toolchain.toml`) and `wasm-bindgen-cli` 0.2.130 — the Makefile installs
it automatically if missing. Output lands in `pkg/` (`wasm-bindgen --target
web`), which is **gitignored — never commit it**.

## Commands

```bash
cargo test -p pokers-wasm
cargo clippy -p pokers-wasm --all-targets -- -D warnings
cargo check -p pokers-wasm --target wasm32-unknown-unknown
```

See the crate [`AGENTS.md`](AGENTS.md) for conventions.
