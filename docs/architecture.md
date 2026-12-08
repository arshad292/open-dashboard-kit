# Architecture

Open Dashboard Kit uses a Next.js App Router site and shared React source. Canonical components, charts, templates, and pure data functions remain in the existing site directories.

| Location | Responsibility |
|---|---|
| `app/` | Dashboard routes, component showcase, and statically generated documentation |
| `components/`, `templates/`, `lib/` | Canonical templates, reusable React source, fixtures, metric functions and types |
| `scripts/distribution-manifest.mjs` | Public component and registry contracts |
| `scripts/build-distribution.mjs` | Transitive source preparation, scoped stylesheet, ESM, declaration output, registry JSON |
| `packages/dashboard-kit/` | Publishable package metadata and the offline installer |
| `examples/` | Independent consumer applications for archive and registry installation |
| `skills/` | Canonical portable skills mirrored into `.claude/skills/` |

The distribution build follows the allowlisted public entries through their imports, rewrites local aliases to relative module paths, and compiles the result into ESM and declarations. The package uses an anchor for breadcrumbs to avoid a framework dependency. Registry files and npm output derive from the same source. Registry items include their local dependency closure and target the isolated `odk/` folder.

The standalone sheet scopes selectors to `.odk`. Its semantic roles derive from the site tokens. Keep `.odk` on the document body if your app uses body-level portals. Both built-in themes preserve the same public custom properties.

The examples build from the actual npm archive or installed registry payload in temporary, independent projects. The package requires React 19 and React DOM 19. Its runtime components require no Next.js adapter.

To attach live data, validate and authorize it on the server. Keep reporting timezones, monetary units, and filter semantics explicit. The fixtures and demo profile use fictional data.

## Dashboard builder

The builder uses a versioned document and immutable history, with client-only browser storage for drafts and saved copies. Data files are parsed under fixed file, row, column and cell limits. Widget previews, configuration exports and generated source share the schema and calculation code in `lib/builder/`. Charts are loaded only when needed by a widget.

The optional local provider adapter is outside the Next.js application. It uses fixed provider endpoints, process environment credentials, and the same validator before returning model output. Read the [builder tutorial](builder.md) for data policies and the schema link.

## Extensions and data

The package extension registry is scoped to each application. A validated plugin can add React widget, chart and template views, theme tokens, and loadable adapters. Registration is atomic. The visual builder retains its separate serializable schema and built-in widget list. The browser integration demo applies registry entries to React views and fetches synthetic records from static endpoints. Host applications own authorization, server-only credentials, pagination and data selection. See the [extension and adapter guide](integrations.md).
