# Releases

Keep the two package versions independent. Review the changelog, MIT
license, third-party notices, archive contents and compatibility results.
Run the README checks from a clean checkout. Do not include local fixtures,
profiles or credentials.

- Python uses `vX.Y.Z` matching pyproject.toml. The release workflow builds
  and tests wheels and the source distribution before GitHub and PyPI
  publication through the configured trusted publisher.
- Web uses `web-X.Y.Z` matching package.json. The web workflow runs the
  locked Rust build, oracle tests and an offline tarball consumer. A web
  tag releases the demo and tarball on GitHub. It cannot trigger the
  Python tag workflow.
- For npm, verify maintainer access to the cvit scope. Review the exact
  archive and integrity printed by `npm run test:package`. Publish that
  tested archive using `npm publish <archive.tgz> --access public` and
  compare the registry dist.integrity for the exact version. Never reuse
  an existing version. Verify the demo independently of npm login.
