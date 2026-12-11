# Validation and releases

Run the checks from a clean Node.js 22 or later checkout:

```sh
npm ci
npm test
npm run lint
npm run typecheck
npm run build
npm run test:mcp
npm audit --audit-level=high
npx playwright install chromium
npm run test:e2e
npm run test:integration
python -m pip install -r examples/data-sources/requirements.txt
node scripts/verify-data-sources.mjs
```

The integration command checks the published archive's contents and size, installs it into an independent React application, exercises the binary installer, and builds an independent Next.js application with shadcn-installed source. Browser checks exercise the example filter, CSV download, and logistics queue.

Check the [Agent Skills specification](https://agentskills.io/specification). In addition to repository tests for YAML, referenced files and mirror files, use the official [skills-ref validator](https://github.com/agentskills/agentskills/tree/main/skills-ref) on the eight skill directories.

The [CI workflow](../.github/workflows/ci.yml) stages the exact tested tarball and checksum. On `master`, the release job can be requested through workflow dispatch or a maintainer's approved release commit. CI verifies the version and release notes, waits for all quality checks, and creates the GitHub release with the tested asset. npm publishing requires separate maintainer credentials or a configured npm trusted publisher.

The package size check caps the compressed archive at 300 KB. Browser regression tests use Chromium.

The builder suite exercises drag and resize, saved workspaces, versioned imports, chart mapping, prompt output, and the 2,500-row import boundary. The independent React example compiles and renders downloaded-format TSX against the packed component library. Provider unit tests use mocked responses and require no live credentials.

## December 8, 2026 adoption audit

### Accessibility

Axe-core 4.14.1 raised label-in-name issues in the shared brand, search and profile navigation and in the builder's widget controls. The component showcase also placed an accessible label on a generic element. The fixes synchronized visible and accessible text and exposed the preview as a named group. A repeat scan reported zero axe violations under the WCAG A/AA tags through 2.2 on 15 Chromium route entry states. Keyboard tests exercised the mobile navigation, global search dialog, component dialog and builder. Browser tests also exercised gallery previews. Cross-browser screen-reader testing, zoom and target-spacing review are open. The automated results cover only the rendered states exercised, and they do not establish WCAG conformance.

### Security

The full npm lockfile audit reported zero known advisories. Automated tests cover malformed and oversized JSON/CSV, unsafe object keys, untrusted text serialized into generated TSX, spreadsheet formula neutralization, invalid plugin registration, adapter bounds, HTTP errors and cancellation. The browser adapters omit cookies, reject redirects, and constrain scheme, content type and response size. The app adds response headers for framing, content sniffing and restricted browser capabilities. Security review covered static JSON-LD and browser-scoped fixtures. Hosted Supabase behavior was verified with a PostgREST-format fixture. A live Row Level Security or authentication assessment requires a Supabase project with test credentials.

### Performance

Single mobile-profile Lighthouse 13.7.0 runs against a local Next.js production build using headless Chromium. Scores are out of 100 and timings are simulated lab measurements. Field performance depends on device, network and deployment.

| Route | Performance | Accessibility | SEO | LCP | TBT | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| /home | 99 | 100 | 100 | 0.91 s | 96 ms | 0 |
| /builder | 94 | 100 | 100 | 2.69 s | 182 ms | 0 |

Use `node scripts/measure-initial-js.mjs` with the production server running to sum gzip sizes of unique scripts explicitly listed in route HTML. Measured initial script sizes were 346.5 KiB for analytics, 208.5 KiB for the overview, 228.9 KiB for the builder, 211.0 KiB for the playground, and 211.6 KiB for integrations. Dynamic chunks and browser cache behavior are outside that calculation. The gallery only mounts the dashboard iframe when requested, and the builder dynamically loads its chart renderer. The builder's largest-contentful-paint result and analytics script size are areas to remeasure after further changes.

## AI-native workflows

The SDK suite tests current and legacy local stdio negotiation, rejected input, multiple dashboard briefs and generated TSX. The clean package integration calls MCP from the installed archive, compiles its generated TSX and renders the result in an independent React application.

Run `npm run benchmark:agent` to measure ten sessions of three fixture-based workflows. The [benchmark](agent-benchmark.md) records timing scope and output sizes. It does not measure paid model quality or customer adoption.
