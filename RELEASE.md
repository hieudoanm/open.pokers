# pokers — latest build

Poker hand evaluation and Texas hold'em Monte Carlo equity simulation from the
terminal. Single static Rust binary, fully offline. Commands: `equity` and
`evaluate`. Default Monte Carlo simulations use 10,000 iterations and optional
seeds are reproducible across platforms.

## Download

| Platform            | Asset                                    |
| ------------------- | ---------------------------------------- |
| Linux x86_64        | `cli-pokers-x86_64-unknown-linux-gnu`    |
| Linux ARM64         | `cli-pokers-aarch64-unknown-linux-gnu`   |
| macOS Apple Silicon | `cli-pokers-aarch64-apple-darwin`        |
| macOS Intel         | `cli-pokers-x86_64-apple-darwin`         |
| Windows x86_64      | `cli-pokers-x86_64-pc-windows-msvc.exe`  |
| Windows ARM64       | `cli-pokers-aarch64-pc-windows-msvc.exe` |

No runtime dependencies.

## Install from source

```sh
git clone https://github.com/hieudoanm/open.pokers
cd open.pokers
cargo build --release
./target/release/pokers --version
```
