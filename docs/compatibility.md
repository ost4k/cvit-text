# Compatibility and performance

The Python API targets CPython 3.10+ and the web build requires ESM,
WebAssembly and modern Unicode support. Node 26.13 and Windows Chrome 159
were exercised. Safari, Firefox, mobile browsers and individual bundlers
have not been qualified. Test on your own hardware and data.

## Web 0.1.0

Times are milliseconds per batch, median / p95. Left columns use a JS
implementation of the same matcher. Right columns include JS validation,
encoding and WASM result conversion. These are synthetic library scenarios,
not page rendering times, server measurements or a full comment resolver.

| Batch | Node JS | Node WASM | Chrome JS | Chrome WASM |
| --- | ---: | ---: | ---: | ---: |
| Character diffs | 1.898 / 2.283 | 0.457 / 0.514 | 2.375 / 2.875 | 0.775 / 0.950 |
| Short token lists | 0.456 / 0.594 | 0.582 / 0.765 | 0.500 / 0.725 | 0.650 / 0.975 |
| Revision history | 2.887 / 3.398 | 1.482 / 1.604 | 3.175 / 4.050 | 2.075 / 2.450 |
| Similarity | 6.522 / 6.913 | 1.257 / 1.307 | 9.000 / 9.800 | 2.175 / 2.425 |
| Quote search | 5.854 / 6.127 | 1.776 / 1.841 | 8.300 / 9.925 | 3.275 / 4.150 |

The adoption targets were 2× for character diff and similarity and a 15%
median time reduction in each corresponding scenario. Headless Chrome
achieved 3.06× and 4.14× with 35% and 61% scenario reductions. A second run
measured 2.15 → 0.70, 7.60 → 1.825, 3.00 → 1.90 and 7.20 → 3.00 ms,
respectively. Short token arrays regress by about 30% in Chrome. Keep JS
for that case when optimizing for speed. The token API is provided for
compatibility and is included in the history timing.

With DevTools attached in interactive Chrome the same build measured
2.575 → 1.475 ms for characters and 3.75 → 3.40 ms for history, below
target. Similarity measured 9.70 → 3.675 ms and quote search 8.35 → 4.225 ms.
Environment matters. Initialization is excluded from repeated batches.
The binary was 45,287 bytes. Initialization took 18.83 ms from bytes in
Node and 9.8 ms on loopback in interactive Chrome. Headless runs supplied
a precompiled module. One-off calls can cost more than JS.

## Reproduction

After the README build run `npm run benchmark` and
`chrome --headless --dump-dom "file:///absolute/path/to/.local/artifacts/measure.html"`
with a separate temporary browser profile. For the interactive test use
`python tools/serve.py` and http://127.0.0.1:8719/benchmarks/web/.
The output arrays give JS then WASM, each as median and p95.

The harness checks equal outputs before timing. It alternates order for
10 warmups and 41 samples of four invocations each. The history batch
tokenizes 75 bilingual revision pairs, computes both diffs and serializes
them. Similarity compares 1,200 contexts. Quote search scans 300 strings
for each of 200 queries and scores six prefixes per query with a fixed
suffix contribution. Tests separately compare 1,872 cases against Python
difflib, plus invalid inputs and budget failures.
