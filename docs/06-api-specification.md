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

## WASM — `@open-pokers/wasm`

```ts
equity(hero: string, board: string, opponents: number,
       iterations: number, seed: bigint): string | null
evaluate(cards: string): string | null

playground_config(): string | null
playground_create(computerPlayers: number, seed: bigint): string | null
playground_next_hand(state: string): string | null
playground_available_actions(state: string, playerIndex: number): string | null
playground_action(state: string, playerIndex: number, action: string): string | null
playground_machine_action(state: string): string | null
playground_pot_total(state: string): string | null
```

- Card inputs are card strings (`"As,Kh"`); `board` may be `""`.
- `seed` is `bigint`; pass `-1n` for time-based entropy.
- Every return value is a JSON **string** — `JSON.parse` it — or `null` on
  invalid input. Never throws for bad cards/actions; throws only on WASM-level
  failures.
- Playground calls are stateless. `state` is the exact serialized `GameState`
  returned by the previous call, and each successful transition returns a new
  serialized `GameState`.
- `action` is one of `fold`, `check`, `call`, `bet`, `raise`.
- `playground_config` returns the core-owned rule configuration (player bounds,
  blinds, starting stack and betting cap) so frontends do not duplicate it.
- `playground_create` accepts 1–9 computer players, so the table never exceeds
  10 seats including the human.
- `GameState.rng_state` is a decimal string inside the JSON, not a number, to
  preserve full `u64` precision in JavaScript.

## JSON shapes

See [data-model.md](./05-data-model.md) — `EquityResult`,
`EvaluationResult`/`HandValue`, `GameState`, `AvailableActions` and `Winner`.
