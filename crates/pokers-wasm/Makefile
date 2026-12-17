.PHONY: lint format build test wasm build-wasm

lint:
	cargo clippy --all-targets -- -D warnings

format:
	cargo fmt

build:
	cargo build --release

test:
	cargo test

wasm:
	cargo build --target wasm32-unknown-unknown

build-wasm:
	cargo build --release --target wasm32-unknown-unknown
	command -v wasm-bindgen >/dev/null 2>&1 || \
		cargo install wasm-bindgen-cli --version 0.2.130 --locked
	wasm-bindgen --target web --out-dir pkg ../../target/wasm32-unknown-unknown/release/pokers_wasm.wasm
