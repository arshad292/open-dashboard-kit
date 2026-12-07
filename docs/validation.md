# Validation and releases

Run the checks from a clean Node.js 22 or later checkout:

```sh
npm ci
npm test
npm run lint
npm run typecheck
npm run build
npm audit --omit=dev --audit-level=high
npx playwright install chromium
npm run test:e2e
npm run test:integration
```

The integration command checks the published archive's contents and size, installs it into an independent React application, exercises the binary installer, and builds an independent Next.js application with shadcn-installed source. Browser checks exercise the example filter, CSV download, and logistics queue.

Check the [Agent Skills specification](https://agentskills.io/specification). In addition to repository tests for YAML, referenced files and mirror files, use the official [skills-ref validator](https://github.com/agentskills/agentskills/tree/main/skills-ref) on the eight skill directories.

The [CI workflow](../.github/workflows/ci.yml) stages the exact tested tarball and checksum. On `master`, the release job can be requested through workflow dispatch or a maintainer's approved release commit. CI verifies the version and release notes, waits for all quality checks, and creates the GitHub release with the tested asset. npm publishing requires separate maintainer credentials or a configured npm trusted publisher.

The package size check caps the compressed archive at 300 KB. Browser checks are limited to Chromium and are not a formal accessibility audit.

The builder suite exercises drag and resize, saved workspaces, versioned imports, chart mapping, prompt output, and the 2,500-row import boundary. The independent React example compiles and renders downloaded-format TSX against the packed component library. Provider unit tests use mocked responses and require no live credentials.
