# Text lab

From a source checkout run the web build in the root README, then
`python tools/serve.py`. Visit http://127.0.0.1:8719/examples/ and stop
the loopback server with Ctrl+C. The demo has no CDN or backend dependency.

Switch between character and whitespace-preserving token comparisons.
Inspect the raw edit ranges beneath the highlighted text. Quote mode takes
one unique original substring and ranks up to 100 exact matches by the
mean similarity of the two surrounding 40-code-point windows. Ties stay
unresolved. This small example has no storage or automatic reattachment.
Each draft is capped at 4,000 UTF-16 code units.
