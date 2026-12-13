# Cvit Text

A Rust library with Python bindings for comparing Unicode text and lists of
tokens. The edit operations follow Python's `difflib.SequenceMatcher` with
default popularity filtering. The algorithm preserves token order and
code-point offsets, including combining marks. It never normalizes the text.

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

The document and WebAssembly experiments in `benchmarks/` are separate
workspaces. They are not part of the Python API. See their
[benchmark notes](benchmarks/README.md).

## License

[MIT](LICENSE).
