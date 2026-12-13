# API

Both bindings match the default Python SequenceMatcher policy, including
popularity filtering on the right from 200 elements. Order matters. Swapping
the inputs can change the alignment and score.

| Python | JavaScript | Inputs |
| --- | --- | --- |
| `char_opcodes` | `charOpcodes` | Two strings |
| `word_opcodes` | `wordOpcodes` | Two lists or arrays of strings, already tokenized |
| — | `ratio` | Two strings |

Each edit is `[tag, oldStart, oldEnd, newStart, newEnd]` (tuple in Python).
End offsets are exclusive. An insertion consumes zero old elements, a
deletion consumes zero new elements, a replacement consumes both, and
equal ranges contain the same elements. Equal empty inputs yield no edits.

Offsets count Unicode code points or tokens. For JavaScript use
`Array.from(text).slice(start, end).join('')`. Direct string slicing counts
UTF-16 code units. Combining marks and emoji sequences can span several
code points. There is no normalization, locale folding or built-in tokenizer.
Preserve separators as tokens to reconstruct exact text.

`ratio` returns twice the count of matched code points divided by the total
length, or 1 for two empty strings. This is an alignment score in [0,1].
Quote search, ambiguity handling and persistence belong to the application.

## Initialization and errors

Python exposes `API_VERSION = 1`. JavaScript exports asynchronous
`createText(wasm?)` and the TypeScript types `TextEngine` and `Opcode`.
The first call initializes one module instance. Concurrent calls share the
same attempt. A failed initialization rejects and can be retried. Pass bytes
or a compiled WebAssembly.Module from a trusted build, or let the browser
fetch the adjacent binary. Methods run synchronously.

Use valid Unicode strings. JS rejects invalid types and lone surrogates
with TypeError when inspected. Size guards may return early. Each side
permits 65,536 elements and 65,536 total code points. An internal scan
budget of 4,000,000 steps also applies. Handle Python `None` or JS `null`
as an incomplete comparison. Never render it as unchanged text or treat a
missing score as zero. For untrusted inputs prefer a smaller request over
retrying without a budget.
