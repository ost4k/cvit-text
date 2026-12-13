"""Differential checks against the exact Python interpreter used by Reader."""

import difflib
import random

import cvit_text


def check(a, b):
    expected = difflib.SequenceMatcher(None, a, b).get_opcodes()
    assert cvit_text.char_opcodes(a, b) == expected, (a, b)
    assert cvit_text.word_opcodes(list(a), list(b)) == expected, (a, b)


rng = random.Random(123)
for pair in [("ab", "acab"), ("tide", "diet"), ("", ""), ("ї", "ї"), ("😀", "😀😀")]:
    check(*pair)
for n in [199, 200, 201, 299, 300, 999]:
    check("a" * n, "b" + "a" * (n - 1))
    for k in range(1, 7):
        check("z" * k + "x" * n, "x" * (n - k) + "z" * k)
for _ in range(5000):
    alphabet = rng.choice(["ab", "aab  😀їє\u0308<&>\n", "текст English!"])
    a = "".join(rng.choices(alphabet, k=rng.randrange(240)))
    b = "".join(rng.choices(alphabet, k=rng.randrange(240)))
    check(a, b)
assert cvit_text.char_opcodes("a" * 65537, "") is None
print("5047 character and token cases passed")
assert cvit_text.API_VERSION == 1
for _ in range(500):
    words = ["кіт", "\r\n", "дощ", "  ", "🌊", "<script>", "i\u0308"]
    a = rng.choices(words, k=rng.randrange(260))
    b = rng.choices(words, k=rng.randrange(260))
    assert (
        cvit_text.word_opcodes(a, b)
        == difflib.SequenceMatcher(None, a, b).get_opcodes()
    )
assert cvit_text.char_opcodes("аб" * 32768, "аб" * 32768) is not None
print("500 multi-token cases passed")
assert cvit_text.word_opcodes(["x" * 65537], []) is None
assert cvit_text.word_opcodes([""] * 65537, []) is None
