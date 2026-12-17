# pokers

Poker hand evaluation and Monte Carlo equity simulation — one Rust engine,
three surfaces: a CLI, a WebAssembly module, and a browser tool.

Know your odds before you commit your chips.

## What it does

- **Texas hold'em equity** — Monte Carlo simulation of win / tie / loss and
  expected pot share against 1–9 random opponents, on any board state from
  preflop to the river.
- **Seven-card evaluator** — ranks the best five-card hand out of five to
  seven cards, with full tie-breakers (wheel straights, kickers, quads vs
  full house, and so on).
- **Deterministic by seed** — pass a seed and every platform reproduces the
  exact same simulation stream, so results are auditable and shareable.

## Three ways to use it

| Surface        | Where                                                                                 | Use it for                                                                              |
| -------------- | ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `pokers` CLI   | `crates/pokers-cli`                                                                   | Scripts, notebooks, quick terminal checks — human tables or `--json`                    |
| `@pokers/wasm` | `crates/pokers-wasm`                                                                  | Embed the engine in any web app — returns JSON strings, no card data leaves the browser |
| Landing site   | `packages/landing` → [hieudoanm.github.io/pokers](https://hieudoanm.github.io/pokers) | The equity calculator at `/app/equity/`, fully client-side                              |

```bash
# CLI
cargo run --release -p pokers-cli -- equity --hero "As Ah" --board "Kh Qh 2c" -o 3 -n 50000 --seed 7
cargo run --release -p pokers-cli -- evaluate "As Ks Qs Js Ts 9c 8d"

# WASM (from packages/landing or any pnpm workspace consumer)
import { equity, evaluate } from '@pokers/wasm';
equity('As,Ah', 'Kh,Qh,2c', 3, 10_000, 7n);   // JSON string or null
```

## Repository layout

```text
pokers/
├── crates/
│   ├── pokers-core/    # cards, 7-card evaluator, Monte Carlo equity, seeded RNG
│   ├── pokers-cli/     # `pokers` binary — clap subcommands equity/evaluate
│   └── pokers-wasm/    # wasm-bindgen cdylib → pkg/ (pnpm package @pokers/wasm)
├── packages/
│   ├── data/cards/     # canonical PNG card faces
│   └── landing/        # Next.js 16 static export → GitHub Pages (/pokers)
├── docs/               # numbered design/engineering series
├── scripts/            # ci.sh, install-local.sh
└── Makefile            # cargo + wasm + landing shortcuts
```

## Install

```bash
curl -fsSL https://raw.githubusercontent.com/hieudoanm/pokers/master/scripts/install.sh | bash
```

The installer downloads the rolling `latest` release binary for your platform
into `~/.local/bin` and falls back to building from source when necessary.
From a local checkout, use `./scripts/install-local.sh` instead.

## Quickstart

```bash
# one-shot local CI reproduction
make ci          # fmt + clippy + tests + wasm pkg + landing checks

# or piece by piece
cargo test --workspace
make wasm        # builds crates/pokers-wasm/pkg (needed by the landing)
pnpm install && pnpm --filter @pokers/landing dev   # http://localhost:3000
```

## Conventions

- Rust 2021 workspace; `cargo fmt` + `clippy -D warnings` must stay clean.
- `pokers-core` owns all logic — CLI and WASM are thin adapters.
- WASM exports return `serde_json` strings (or `null` on invalid input);
  `seed = -1` means time-based entropy.
- Landing is a static export (`output: "export"`, `basePath: "/pokers"`);
  all simulation runs in the browser via the WASM module.
- Conventional Commits enforced by commitlint + husky/lint-staged.

## License

MIT © 2026 hieudoanm
