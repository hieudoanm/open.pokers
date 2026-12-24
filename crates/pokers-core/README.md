# pokers-core

Poker hand evaluation, Monte Carlo equity simulation, and the fixed-limit
multiplayer playground engine — the engine behind the `pokers` CLI, the
`@open-pokers/wasm` bindings, and the desktop app. Package `pokers-core`, lib name
`poker`. No CLI or browser concerns live here.

## What it does

- **Cards** — `Card`/`Suit`, parsing (`"As"`, `"Kh"`, `"10d"`…), `deck()`,
  `cards()` for comma/space-separated input, `ensure_unique()` validation.
- **Hand evaluation** — `evaluate_five` (exactly five cards) and
  `evaluate_best` (five to seven cards, best five-card hand) returning a
  `HandValue` with `HandCategory` (high card → royal flush) and kickers.
- **Monte Carlo equity** — `simulate_equity(hero, board, opponents,
  iterations, seed)` estimates showdown equity: win/tie/loss shares, equity
  percentage, and per-category win counts (`EquityResult`,
  `HandCategoryCount`). Missing hole/community cards are sampled without
  replacement; ties count fractionally.
- **Fixed-limit playground** — `create_game`, `perform_action`,
  `perform_machine_action`, `next_hand`, `available_actions` and `pot_total`
  implement one human plus 1–9 computer players: blinds, fixed-limit raises,
  street progression, showdowns, split pots, uncontested pots and stack rebuys.
- **Deterministic RNG** — `Rng` is a SplitMix64-style PRNG: the same seed
  produces the same simulation/table stream on every platform.

## Usage

```rust
use poker::{card, cards, create_game, deck, evaluate_best, simulate_equity};

let hero = cards("As,Ah")?;
let board = cards("Kh,Qh,2c")?;
let result = simulate_equity(&hero, &board, 3, 50_000, 7)?;
println!("equity: {:.2}%", result.equity);

let value = evaluate_best(&cards("As Ks Qs Js Ts 9c 8d")?)?;
println!("{}", value.category.as_str()); // "straight flush"

let table = create_game(3, 7)?; // you + three computer players
println!("pot: {}", poker::pot_total(&table));
```

Errors are `Result<_, String>`.

## Commands

```bash
cargo test -p pokers-core
cargo clippy -p pokers-core --all-targets -- -D warnings
cargo fmt -p pokers-core -- --check
```

See the crate [`AGENTS.md`](AGENTS.md) for conventions.
