# AGENTS.md — crates/pokers-cli (`pokers`)

The `pokers` binary: clap derive CLI over `pokers-core` — `equity` and
`evaluate`. Global `--json` (`-j`); `build.rs` stamps `BUILD_TIME` for
`--version` (`pokers <ver> (build <ts>)`).

## Commands

```bash
cargo run -p pokers-cli -- --help
cargo test -p pokers-cli
```

## Conventions

- Diagnostics go to stderr; stdout carries only command output.
- clap owns usage errors (exit 2) and help/version (exit 0); runtime errors exit 1.
- Release artifacts are named `cli-pokers-<target>`.
