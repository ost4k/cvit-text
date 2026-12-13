# Experiments

Neither prototype is part of the published API. Run these from the repository
root with Rust, maturin and Node installed.

```sh
maturin build --locked --release -m benchmarks/document/Cargo.toml -i python --out .local/artifacts/probe
rustup target add wasm32-unknown-unknown
cargo install --locked wasm-bindgen-cli --version 0.2.130
cargo build --locked --manifest-path benchmarks/wasm/Cargo.toml --target wasm32-unknown-unknown --release
wasm-bindgen benchmarks/wasm/target/wasm32-unknown-unknown/release/editor_probe.wasm --target nodejs --out-dir .local/artifacts/wasm
node benchmarks/wasm/compare.cjs
```

The document probe accepts only the benchmark's flat paragraphs of text and
hard breaks. Never use it for validation or sanitization. JSON serialization
and parsing dominate its runtime on previously decoded input.

The editor probe compares character and word counts. Unrestricted Unicode
categories varied across Unicode database versions. The guarded prototype
matched the scalar sweep on Node 26.13.0 but was slower than a single JS
loop for the mixed Ukrainian and English fixture. No npm package is built.
