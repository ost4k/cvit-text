# Security

Report vulnerabilities privately to the maintainer via the repository's
Security tab if private reporting is available. Otherwise open a public
issue requesting a private contact channel without exploit details, secrets
or user text. Include package version, runtime and a minimal synthetic
reproduction in the private report.

Treat text as untrusted. Render using text nodes and verify the origin of
the WASM binary. Resource limits apply per call. Applications must also
limit request size and frequency, handle budget failures and decide whether
to isolate CPU work in a worker.
