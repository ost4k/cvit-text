# Cvit Text

Local Rust workspace. The core has no Python dependencies. The optional
`cvit_text` extension exposes API_VERSION 1 for Python callers. No registry
publication is required. Package names and distribution rights must be checked
before any public release.

## Diff

`char_opcodes(old, new)` compares Unicode scalar values. `word_opcodes(a,b)`
accepts two sequences of strings already split by the application. Both return
SequenceMatcher-style tags and half-open ranges, with popularity filtering on
the second input. No Unicode normalization, whitespace folding, HTML rendering
or database interaction occurs in the kernel.

Callers must cap both sequence lengths and total input text before PyO3
materializes the arguments. Reader caps each side at 65,536 code points.
The core returns None for more than 65,536 elements per side or when the
four-million scan budget runs out. Callers must then run their compatible
fallback, never treat None as an empty change set.

## Build and test

Qualified locally on Linux amd64 with Rust 1.100.1, maturin 1.16.0 and CPython
3.15.2. Use an isolated Python environment with maturin installed.

```sh
cargo test --locked -p cvit-text-core
maturin build --locked --release -m crates/cvit-text-python/Cargo.toml -i python --out .local/artifacts
python -m pip install --no-index --no-deps .local/artifacts/cvit_text-0.1.0-*.whl
python tests/parity.py
```

The downstream Reader benchmark and integration record live in
`docs/performance/cvit-text.md` in Reader. No WASM diff export is needed for
the existing history UI, which renders server-computed changes.
