"""Stream deterministic Python golden cases to the independent browser tests."""
import difflib
import json
import random

rng = random.Random(123124)


def emit(a, b):
    matcher = difflib.SequenceMatcher(None, a, b)
    print(json.dumps([a, b, matcher.get_opcodes(), matcher.ratio()]))


for a, b in [("", ""), ("a", ""), ("", "b"), ("ab", "acab"), ("tide", "diet"),
             ("ї", "ї"), ("👨‍👦", "👨‍👧"), ("<b>&", "&\n"), ("a\0b", "a\u200bb")]:
    emit(a, b)

for n in [39, 40, 41, 199, 200, 201, 299, 300, 301]:
    emit("a" * n, "b" + "a" * (n - 1))
    for count in range(1, 7):
        emit("q" * count + "x" * n, "x" * (n - count) + "q" * count)

for i in range(1800):
    alphabet = rng.choice(["ab", "aab  😀їє\u0308<&>\n", "текст English!", "і\u0308ї\u200b"])
    if i % 3 == 0:
        alphabet = ["", "a", "  ", "довге слово", "ї", "😀", "👩‍💻", "\r\n"]
    pair = [rng.choices(alphabet, k=rng.randrange(230)) for _ in range(2)]
    if i % 3:
        pair = ["".join(v) for v in pair]
    emit(*pair)
