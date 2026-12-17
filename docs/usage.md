# pokers usage

`pokers` evaluates Texas hold'em hands and estimates showdown equity with Monte Carlo simulation.

## Card syntax

Cards are a rank followed by a suit:

- ranks: `2`–`9`, `T` or `10`, `J`, `Q`, `K`, `A`
- suits: `c` clubs, `d` diamonds, `h` hearts, `s` spades

Examples: `As`, `Kh`, `Td`, `10c`, `2s`. Lists may be separated by commas and/or whitespace.

## `pokers equity`

Estimate Texas hold'em equity.

```bash
pokers equity --hero As,Ah [options]
```

Options:

- `--hero <cards>` — required; exactly two unique hole cards
- `--board <cards>` — optional; zero to five unique community cards
- `--opponents, -o <n>` — random opposing hands, `1`–`9` (default `1`)
- `--iterations, -n <n>` — Monte Carlo iterations (default `10000`)
- `--seed <n>` — deterministic seed; omit for time-based entropy
- `--json, -j` — machine-readable output

Examples:

```bash
pokers equity --hero As,Ah --iterations 10000 --seed 7
pokers equity --hero As,Kh --board Qh,Jh,2c -o 3 -n 10000 --seed 11
pokers equity --hero As,Ah -n 10000 --seed 7 --json
```

Output fields:

- `equity` — expected pot share; tied pots count fractionally
- `win_rate` — showdowns where hero is the unique winner
- `tie_rate` — showdowns where hero ties for the best hand
- `loss_rate` — showdowns where an opponent wins
- `hand_categories` — distribution of hero's best final hand

## `pokers evaluate`

Evaluate the best five-card hand in five to seven cards.

```bash
pokers evaluate "As Ks Qs Js Ts 9c 8d"
pokers evaluate "As Ks Qs Js Ts 9c 8d" --json
```

The output includes the category, ordered tie-break ranks and the internal base-15 score.

## Errors and exit codes

- usage/help/version are owned by clap (`0` for help/version, `2` for usage errors)
- invalid cards, duplicates or impossible simulations exit `1` and print `error: ...` to stderr
- stdout carries only command output
