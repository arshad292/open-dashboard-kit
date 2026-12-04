# Open Dashboard Kit

[![CI](https://github.com/arshad292/open-dashboard-kit/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/arshad292/open-dashboard-kit/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Open Dashboard Kit is an MIT-licensed, source-first toolkit for building dashboards with Next.js and React. It includes seven working templates, a browsable library of 37 reusable components, and eight portable Agent Skills.

**Live demo** · [Open Dashboard Kit](https://open-dashboard-kit.vercel.app/)

| Explore | What you'll find |
|---|---|
| [Analytics](https://open-dashboard-kit.vercel.app/) | Paid revenue, period comparisons, channel mix, and an order explorer |
| [Templates](https://open-dashboard-kit.vercel.app/templates) | Logistics, CRM, e-commerce, finance, projects, and admin workflows |
| [Components](https://open-dashboard-kit.vercel.app/components) | Live previews, usage snippets, and copyable source |
| [Agent Skills](https://open-dashboard-kit.vercel.app/skills) | Design, architecture, accessibility, responsive layout, review, and logistics guidance |

## Get started

Install Node.js 22 or newer and npm, then run:

```sh
git clone https://github.com/arshad292/open-dashboard-kit.git
cd open-dashboard-kit
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The sample data is synthetic and uses November 30, 2026 as its reference date. The demo requires no environment variables, account, API key, or database.

## What the kit supports

- Shared workspace shell with a collapsible sidebar, active links, breadcrumbs, and a mobile drawer.
- A global search and command palette with Ctrl+K or Cmd+K and arrow-key navigation.
- Demo notifications, profile preferences, and persisted light, dark, or system appearance.
- Tables with sorting, filters, pagination, column visibility, and CSV export across the filtered result set.
- Reusable dialogs, confirmations, toast feedback, status indicators, loading, empty, and error states.
- Domain action queues and charts tied to the sample records, plus the original 7-, 30-, and 90-day analytics windows.

See [template definitions](docs/templates.md), [metric definitions](docs/metrics.md), [component APIs](docs/components.md), and [architecture](docs/architecture.md).

## Validate and capture screenshots

```sh
npm test
npm run lint
npm run typecheck
npm run build
npx playwright install chromium
npm run test:e2e
```

Browser tests save real desktop light/dark, mobile, logistics, and component showcase screenshots to `artifacts/screenshots/`. The [GitHub Actions runs](https://github.com/arshad292/open-dashboard-kit/actions) publish them in the `dashboard-screenshots` artifact. See [validation](docs/validation.md) for coverage and release checks.

## Reuse and deploy

Copy a component with its imports and semantic CSS variables. Use [the components catalog](https://open-dashboard-kit.vercel.app/components) to inspect the source, or read the [source integration guide](docs/components.md).

For a hosted demo, choose Next.js, the repository root, and Node.js 22.x in Vercel. The default production branch is `master`. Vercel builds from the checked-in lockfile. For real data, validate API payloads and authorize requests on the server. The demo profile and notifications model local UI behavior.

## Use with Claude Code

Start Claude Code from the repository root and run `/dashboard-design Build an inventory dashboard using the existing components`. Other Agent Skills-compatible tools can load the appropriate directory from `skills/`, including its references. Edit canonical skills first, run `npm run skills:sync`, and commit the mirrors. See [skill documentation](docs/skills.md).

## Contributing

See the [roadmap](docs/roadmap.md), [changelog](CHANGELOG.md), [contribution guide](CONTRIBUTING.md), [code of conduct](CODE_OF_CONDUCT.md), and [security policy](SECURITY.md). Report reproducible workflow or accessibility issues with the template, viewport, and steps.

[MIT license](LICENSE). Third-party dependencies retain their respective licenses.
