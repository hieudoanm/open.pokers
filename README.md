# pokers

Poker hand evaluation, Monte Carlo equity simulation, and a fixed-limit
multiplayer playground — one Rust engine, three surfaces: a CLI, a WebAssembly
module, and a desktop app.

Know your odds before you commit your chips.

## Screenshots

![Pokers demo — Monte Carlo equity simulation and the fixed-limit playground](assets/demo/pokers-demo.gif)

| Equity calculator | Playground |
| --- | --- |
| ![Monte Carlo equity calculator — made-hand distribution and win rates](assets/demo/equity.png) | ![Fixed-limit playground against computer players](assets/demo/playground.png) |

## What it does

- **Texas hold'em equity** — Monte Carlo simulation of win / tie / loss and
  expected pot share against 1–9 random opponents, on any board state from
  preflop to the river.
- **Seven-card evaluator** — ranks the best five-card hand out of five to
  seven cards, with full tie-breakers (wheel straights, kickers, quads vs
  full house, and so on).
- **Playground** — play fixed-limit Texas hold'em against 1–9 computer
  players (maximum 10 seats including you), with blinds, capped betting,
  machine opponents, showdowns, split pots and rotating dealer positions.
- **Deterministic by seed** — pass a seed and every platform reproduces the
  exact same simulation/table stream, so results are auditable and shareable.

## Three ways to use it

| Surface        | Where                                                                                 | Use it for                                                                              |
| -------------- | ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `pokers` CLI   | `crates/pokers-cli`                                                                   | Scripts, notebooks, quick terminal checks — human tables or `--json`                    |
| `@open-pokers/wasm` | `crates/pokers-wasm`                                                                  | Embed the engine in any web app — returns JSON strings, no card data leaves the browser |
| Desktop app    | `packages/apps/desktop/tauri`                                                          | Equity calculator, hand evaluator, and playground — Next.js UI over `@open-pokers/wasm`, bundled with Tauri 2 |
| Landing site   | `packages/landing` → [hieudoanm.github.io/open.pokers](https://hieudoanm.github.io/open.pokers) | Marketing site only — the simulator moved to the desktop app                           |

```bash
# CLI
cargo run --release -p pokers-cli -- equity --hero "As Ah" --board "Kh Qh 2c" -o 3 -n 50000 --seed 7
cargo run --release -p pokers-cli -- evaluate "As Ks Qs Js Ts 9c 8d"

# WASM (from the desktop app or any pnpm workspace consumer)
import { equity, evaluate } from '@open-pokers/wasm';
equity('As,Ah', 'Kh,Qh,2c', 3, 10_000, 7n);   // JSON string or null
```

## Repository layout

```text
open.pokers/
├── crates/
│   ├── pokers-core/    # cards, evaluator, Monte Carlo equity, playground engine, seeded RNG
│   ├── pokers-cli/     # `pokers` binary — clap subcommands equity/evaluate
│   └── pokers-wasm/    # wasm-bindgen cdylib → pkg/ (pnpm package @open-pokers/wasm)
├── packages/
│   ├── data/cards/     # canonical PNG card faces
│   ├── apps/desktop/tauri/ # Next.js 16 + Tauri 2 desktop app
│   └── landing/        # Next.js 16 static export → GitHub Pages (/open.pokers)
├── docs/               # numbered design/engineering series
├── scripts/            # ci.sh, install-local.sh
└── Makefile            # cargo + wasm + landing shortcuts
```

## Install

```bash
curl -fsSL https://raw.githubusercontent.com/hieudoanm/open.pokers/master/scripts/install.sh | bash
```

The installer downloads the rolling `latest` release binary for your platform
into `~/.local/bin` and falls back to building from source when necessary.
From a local checkout, use `./scripts/install-local.sh` instead.

## Quickstart

```bash
# one-shot local CI reproduction
make ci          # fmt + clippy + tests + wasm pkg + web/desktop checks

# or piece by piece
cargo test --workspace
make wasm        # builds crates/pokers-wasm/pkg (needed by the desktop app)
pnpm install
pnpm --filter @open-pokers/desktop-tauri dev   # http://localhost:3400 (desktop frontend)
pnpm --filter @open-pokers/landing dev       # http://localhost:3000 (marketing site)
```

## Conventions

- Rust 2021 workspace; `cargo fmt` + `clippy -D warnings` must stay clean.
- `pokers-core` owns all logic — CLI and WASM are thin adapters.
- WASM exports return `serde_json` strings (or `null` on invalid input);
  `seed = -1` means time-based entropy.
- The desktop app (`packages/apps/desktop/tauri`) is a static Next.js
  export wrapped by Tauri 2; all simulation and playground logic runs
  client-side via the WASM module. The TypeScript playground adapter only
  converts state casing/serialization — game rules stay in `pokers-core`.
- Conventional Commits enforced by commitlint + husky/lint-staged.

## License

MIT © 2026 hieudoanm
