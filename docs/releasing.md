# Release process

1. Update the root and package versions, dependency lockfile, CHANGELOG, and versioned notes in releases/. Record breaking changes with migration steps. Follow the [public API compatibility policy](public-api.md).
2. Run npm ci, unit tests, type checks, lint, build, dependency audit, browser tests and distribution tests. The pipeline installs the produced tarball and shadcn items in independent applications. Check accessibility results and release-relevant screenshots.
3. Push the reviewed change to master. A maintainer can trigger the CI workflow with its release input or use the [release] commit marker. The publish job needs successful verification, the versioned notes, and write permissions. It publishes the exact tested archive and SHA256 checksum to GitHub, using the commit checked by CI as the tag target.
4. Download the named assets from the published release, run `sha256sum -c SHA256SUMS`, and install the archive in a clean React 19 project. Keep the published artifact immutable. Issue a new patch if a validation step finds a release defect.
5. npm publication requires a separately authorized npm maintainer or trusted publisher. The GitHub release job creates no npm publication. Use the GitHub archive until registry publication and independent verification succeed.

For the website, verify the production deployment's Git commit and run a smoke test against the existing Vercel project before announcing it. Keep production deployment and release verification links in the release record.
