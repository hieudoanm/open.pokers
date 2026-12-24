# 08 — Tech stack

| Layer         | Choice                                                                                |
| ------------- | ------------------------------------------------------------------------------------- |
| Language      | Rust 1.100.1 (`rust-toolchain.toml`: rustfmt, clippy, `wasm32-unknown-unknown`)       |
| Edition       | Rust 2021 workspace, `resolver = "2"`                                                 |
| Serialization | `serde`/`serde_json` (pinned `=` versions)                                            |
| CLI           | `clap` 4 derive                                                                       |
| WASM          | `wasm-bindgen` 0.2.130 + `js-sys`; `wasm-bindgen-cli` 0.2.130                         |
| Site          | Next.js 16.5.3 static export, React 19.3, Tailwind 4.3 + DaisyUI 5.8                  |
| Package mgr   | pnpm 12.29 + Turborepo 2.11 (`packages/**` + `crates/pokers-wasm`)                    |
| Testing       | `cargo test` (unit tests in-crate) + Vitest 5/jsdom (landing)                         |
| Quality       | `cargo fmt` (style_edition 2024), `clippy -D warnings`, ESLint 10, Prettier 3         |
| Git hooks     | husky 9 + lint-staged + commitlint (Conventional Commits)                             |
| CI            | GitHub Actions — rust-quality/audit, cli-build matrix + release, landing-build/deploy |
| Deploy        | GitHub Pages, `basePath: /open.pokers`                                                     |
