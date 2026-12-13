# Cvit Text

A Rust library with Python and WebAssembly bindings for comparing Unicode text and lists of
tokens. The edit operations follow Python's `difflib.SequenceMatcher` with
default popularity filtering. The algorithm preserves token order and
code-point offsets, including combining marks. It never normalizes the text.

[Offline demo](https://github.com/ost4k/cvit-text/releases/download/web-0.1.0/cvit-text-demo.html) · [API](docs/api.md) · [Measurements](docs/compatibility.md) · [Architecture](docs/architecture.md) · [Releases](docs/release.md)

## JavaScript and TypeScript

Install with `npm install @cvit/text`. Browser ESM example with a bundler
that copies the adjacent WASM asset (or use the relative import in
[the demo](examples/demo.js)).

```js
import { createText } from '@cvit/text';
const text = await createText();
const edits = text.charOpcodes('ліс', 'літо');
if (edits !== null) console.log(edits);
console.log(text.ratio('abc', 'abd')); // 2/3
```

In Node ESM supply the bytes explicitly.

```js
import { readFile } from 'node:fs/promises';
import { createText } from '@cvit/text';
const url = new URL(import.meta.resolve('@cvit/text/engine.wasm'));
const text = await createText(await readFile(url));
console.log(text.wordOpcodes(['blue', 'sky'], ['sky']));
```

Initialize once. Serve WASM as `application/wasm`. All methods return
`null` on budget exhaustion. Short token lists can be faster in plain JS.
The package does not include editor statistics or a document parser.

## Python

Install the package with `python -m pip install cvit-text`. Import it as
`cvit_text`. The Python API targets CPython 3.10 and newer.

```python
from difflib import SequenceMatcher
import cvit_text

def compare(old, new):
    edits = cvit_text.char_opcodes(old, new)
    if edits is None:
        return SequenceMatcher(None, old, new).get_opcodes()
    return edits

assert compare("ліс", "літо") == [
    ("equal", 0, 2, 0, 2),
    ("replace", 2, 3, 2, 4),
]
assert cvit_text.word_opcodes(["blue", "sky"], ["sky"]) == [
    ("delete", 0, 1, 0, 0),
    ("equal", 1, 2, 0, 1),
]
```

`API_VERSION` is 1. Both functions return a list of five-tuples
`(tag, old_start, old_end, new_start, new_end)`. Ranges are half-open.
Tags are `equal`, `delete`, `insert` and `replace`. The Python functions
expect valid Unicode strings without unpaired surrogates. The caller
controls tokenization and escaping.

Each side is limited to 65,536 code points and 65,536 elements. The core
also limits candidate scanning to four million steps. Exceeding a budget
returns `None`. Callers may reject expensive input or run an appropriate
fallback. The example fallback is not resource bounded.

## Development

The dependency-free Rust core is under `crates/cvit-text-core`. The
extension is built separately using PyO3 and maturin. For a local build,
install Rust with edition 2024 support and use an isolated Python environment.

```sh
python -m pip install maturin==1.16.0
cargo test --locked -p cvit-text-core
maturin build --release --locked -i python --out .local/artifacts
maturin sdist --out .local/artifacts
python -m pip install --no-index --no-deps .local/artifacts/*.whl
python tests/parity.py
```

For the web build use a POSIX shell, Rust, Python and Node 26.

```sh
rustup target add wasm32-unknown-unknown
cargo install --locked wasm-bindgen-cli --version 0.2.130
npm ci
npm run build
npm test
npm run test:package
npm run demo
```

Open `.local/artifacts/cvit-text-demo.html` locally or follow the
[demo guide](examples/README.md). See [contributing](CONTRIBUTING.md),
[security](SECURITY.md) and [third-party notices](THIRD_PARTY_NOTICES.md).

The document and editor statistics experiments in `benchmarks/` are separate
workspaces. They are not part of the Python API. See their
[benchmark notes](benchmarks/README.md).

## License

[MIT](LICENSE).
