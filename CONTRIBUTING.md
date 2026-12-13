# Contributing

Start with the build steps in the README. Keep Python and web changes in
their respective bindings. For matcher changes run both suites and add a
small reproducible example to the core tests. Include Unicode, ties,
popularity boundaries and budget failures where relevant.

Run `cargo fmt --all` and `cargo fmt --manifest-path web/Cargo.toml`.
Include benchmark inputs, runtime versions and before/after measurements
for performance claims. Use synthetic or redistributable examples only.
Do not commit generated binaries, local profiles or credentials.
