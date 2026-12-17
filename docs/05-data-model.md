# 05 — Data model

## Cards

- `Card { rank: u8, suit: Suit }`; `Suit ∈ {Clubs, Diamonds, Hearts, Spades}`.
- Text form: rank `2`–`9`, `T`, `J`, `Q`, `K`, `A` + suit `c|d|h|s`
  (e.g. `As`, `10h`, `Td`). Parsing accepts comma- or whitespace-separated
  lists via `cards()`.
- `deck()` builds the 52-card deck; `ensure_unique()` rejects duplicates.

## Hand evaluation

- `evaluate_five(&[Card]) -> HandValue` ranks exactly five cards.
- `evaluate_best(&[Card]) -> HandValue` tries every 5-card combination of
  5–7 cards and keeps the best.
- `HandCategory` is ordered weakest→strongest:
  `HighCard < OnePair < TwoPair < ThreeOfAKind < Straight < Flush <
FullHouse < FourOfAKind < StraightFlush` (serde `snake_case`).
- `HandValue { category, tiebreakers, score }` — `score` is a `u64`
  encoding `(category, tiebreakers…)` so comparisons are a single integer
  ordering. Tiebreakers cover kickers and wheel-straight (A-2-3-4-5).

## Simulation

- `simulate_equity(hero, board, opponents, iterations, seed)`:
  - `hero`: exactly 2 cards; `board`: 0–5 cards; `opponents`: 1–9;
    `iterations` > 0 (validated up front).
  - Deals opponent hole cards and remaining board cards from the leftover
    deck each iteration; ties split the pot fractionally.
- `EquityResult` (serde): `iterations, opponents, seed, hero, board,
wins, ties, losses, win_rate, tie_rate, loss_rate, equity,
hand_categories: [{category, count, rate}]`.
  `equity` = expected pot share (win = 1, tie = 1 / number of tied winners).

## WASM boundary types

`EvaluationResult`/`HandValue` JSON: `{category, tiebreakers, score}` —
mirrored in `packages/landing/src/app/app/shared.ts`.
