# Architecture

- `crates/cvit-text-core` builds ordered match blocks, breaks ties by earliest
  left and then earliest right position, extends matches across popular
  elements and emits half-open edit ranges. Repetitive work is bounded.
- `crates/cvit-text-python` supplies the PyO3 extension built by maturin.
  The generic core indexes items with a hash map.
- `web/` is an independent Cargo workspace. JavaScript validates strings and
  assigns shared integer IDs to equal tokens across both arrays. The WASM
  binding uses a compact positional index with a 16-probe limit and falls
  back to the generic matcher on excessive collisions. Both indexes feed
  the same matching loop. Each edit crosses the boundary as five integers.
- `examples/` handles tokenization, rendering and quote ranking. There are
  no application, database, DOM or network dependencies in the Rust core.
- `benchmarks/web/` compares the public JS adapter with a standalone JS
  matcher. The document and editor statistics probes have separate contracts
  and are excluded from the packages.

Use the Python extension for server-side calls. Web code can run in a Worker
if repeated synchronous calls would block interaction. Keep scoring policy,
trusted data handling and HTML escaping at the integration boundary.
