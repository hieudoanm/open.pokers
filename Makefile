.PHONY: build test clippy fmt run install clean wasm ci

build:
	cargo build --release
	@echo ""
	@echo "Binary size:"
	@ls -lh target/release/pokers | awk '{printf "  %s  %s\n", $$5, $$9}'

test:
	cargo test --workspace

coverage:
	cargo llvm-cov --workspace --fail-under-lines 80 --fail-under-functions 80

clippy:
	cargo clippy --workspace --all-targets

fmt:
	cargo fmt --all

wasm:
	cd crates/pokers-wasm && make build-wasm

install:
	./scripts/install-local.sh

run:
	cargo run --release -- $(ARGS)

ci:
	./scripts/ci.sh

clean:
	cargo clean
