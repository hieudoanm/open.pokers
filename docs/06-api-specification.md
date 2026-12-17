# 06 — API specification

## CLI — `pokers`

```
pokers equity --hero <cards> [--board <cards>] [-o|--opponents N]
               [-n|--iterations N] [--seed N] [--json]
pokers evaluate <cards>
```

- `--hero` (required): two comma/space-separated cards, e.g. `"As Kh"`.
- `--board`: 0–5 known community cards (default empty).
- `-o/--opponents`: 1–9 (default 1). `-n/--iterations`: Monte Carlo runs
  (default 10 000). `--seed`: reproducible stream; omit for entropy.
- `--json`: emit the serialised `EquityResult` instead of the table.
- `evaluate`: positional 5–7 cards → prints category, tiebreakers, score.
- Exit codes: `0` success, non-zero on invalid input/IO errors.

## WASM — `@pokers/wasm`

```ts
equity(hero: string, board: string, opponents: number,
       iterations: number, seed: bigint): string | null
evaluate(cards: string): string | null
```

- Inputs are card strings (`"As,Kh"`); `board` may be `""`.
- `seed` is `bigint`; pass `-1n` for time-based entropy.
- Return value is a JSON **string** — `JSON.parse` it — or `null` on
  invalid input. Never throws for bad cards; throws only on WASM-level
  failures.

## JSON shapes

See [data-model.md](./05-data-model.md) — `EquityResult` and
`EvaluationResult`/`HandValue`.
