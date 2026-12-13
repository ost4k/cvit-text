#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
cargo build --locked --manifest-path web/Cargo.toml --release --target wasm32-unknown-unknown
"${WASM_BINDGEN:-wasm-bindgen}" "${CARGO_TARGET_DIR:-web/target}/wasm32-unknown-unknown/release/cvit_text_web.wasm" --target web --out-dir dist --out-name engine
cp web/index.js web/index.d.ts dist/
