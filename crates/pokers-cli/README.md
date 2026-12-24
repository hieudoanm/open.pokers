# pokers-cli

The `pokers` binary — a thin clap-derive CLI over `pokers-core` for poker
hand evaluation and Monte Carlo equity simulation. Diagnostics go to stderr;
stdout carries only command output. `build.rs` stamps `BUILD_TIME` so
`--version` reports `pokers <ver> (build <ts>)`.

## Commands

```bash
# Monte Carlo showdown equity
pokers equity --hero "As Ah" --board "Kh Qh 2c" -o 3 -n 50000 --seed 7

# Evaluate the best five-card hand in 5–7 cards
pokers evaluate "As Ks Qs Js Ts 9c 8d"

# Machine-readable output
pokers --json equity --hero "As Ah" -o 1 -n 10000
```

`equity` flags: `--hero` (required, two cards), `--board` (0/3/4/5 known
community cards), `-o/--opponents`, `-n/--iterations` (default 10 000),
`--seed` (omit for time-based entropy). `evaluate` takes five to seven
comma/space-separated cards and prints the category, tiebreakers, and score.

Global `-j/--json` switches both commands to serialized output.

## Install / build

```bash
cargo build --release -p pokers-cli   # binary: target/release/pokers
cargo run -p pokers-cli -- --help
```

Release artifacts are named `cli-pokers-<target>` (see `ci-cli.yaml` and
`ci-release.yaml`).

## Commands

```bash
cargo test -p pokers-cli
cargo clippy -p pokers-cli --all-targets -- -D warnings
cargo fmt -p pokers-cli -- --check
```

See the crate [`AGENTS.md`](AGENTS.md) for conventions.
