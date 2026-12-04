# Open Dashboard Kit

[![CI](https://github.com/arshad292/open-dashboard-kit/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/arshad292/open-dashboard-kit/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**Build business dashboards that are clear, accessible and adaptable — with or without an AI coding agent.**

Open Dashboard Kit is an MIT-licensed, source-first collection of React dashboard components, working templates and portable Agent Skills. Instead of starting from an empty admin shell, developers can reuse complete workflows and transparent metric calculations, then replace the synthetic data with their own services.

> Early development (0.1.0). The analytics template is implemented; other templates are planned. This is a source kit, not a published npm package or a production analytics service.

**Live demo** · [Open Dashboard Kit on Vercel](https://open-dashboard-kit.vercel.app/)

## What's inside

- Responsive analytics workspace with persistent light/dark/system-initial theme.
- Paid revenue, order count, unique customers and average paid-order value; comparison with the immediately preceding period.
- Interactive revenue area chart and revenue-by-channel donut with text alternatives.
- 7-, 30- and 90-day windows over 180 days of deterministic, synthetic transactions.
- Search, status filtering, sorting, pagination, and CSV export of matching rows.
- Reusable source components, shared CSS design tokens and a mobile navigation dialog.
- A portable dashboard-design Agent Skill and project-local Claude Code installation.

## Dashboard screenshots

Actual browser screenshots (desktop light, desktop dark and mobile light) were captured by the passing [browser CI run](https://github.com/arshad292/open-dashboard-kit/actions/runs/47388967372). Download the [dashboard-screenshots artifact](https://github.com/arshad292/open-dashboard-kit/actions/runs/47388967372/artifacts/15868573249) while it is available (GitHub sign-in may be required). For future captures, see the latest [CI runs](https://github.com/arshad292/open-dashboard-kit/actions).

## Get started

Install Node.js 22 or newer and npm. From your terminal:

```sh
git clone https://github.com/arshad292/open-dashboard-kit.git
cd open-dashboard-kit
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). No account, API key or database is required. Data ends on November 30, 2026 by design; date windows are relative to this fixed sample date, not the current date.

## Deploy a demo

Import this repository into [Vercel](https://vercel.com/new) as a Next.js project, using the repository root and default build settings. Select Node.js 22.x and the `master` production branch. No environment variables are required.

## Quality checks

```sh
npm test
npm run lint
npm run typecheck
npm run build
```

The first `npm install` creates `package-lock.json`; review and commit it. Subsequent installs should use `npm ci`. The included CI workflow supports both initial bootstrap and locked installations. See [validation notes](docs/validation.md) for checks actually performed on this initial package.

For browser smoke tests and real dashboard screenshots, run `npx playwright install chromium`, then `npm run test:e2e` after the production build. CI uploads desktop light/dark and mobile screenshots as a workflow artifact when the browser tests pass. See the [Actions page](https://github.com/arshad292/open-dashboard-kit/actions) for runs and artifacts.

## Architecture

```text
app/                    Next.js App Router and theme tokens
components/ui/          Button and card primitives
components/navigation/  Sidebar, mobile navigation and header
components/dashboard/   KPI presentation
components/charts/      Revenue and channel charts
components/tables/      Transaction explorer
templates/analytics/    Dashboard composition
lib/                    Data generation, metrics and utilities
skills/                 Canonical portable Agent Skills
.claude/skills/         Claude Code project-local skill copies
scripts/                Skill synchronization
tests/                  Node unit tests
.github/                CI and contribution templates
```

The current implementation uses Next.js, React, TypeScript, Tailwind CSS, Recharts, Lucide, Radix Dialog and next-themes. The CSS token naming and aliases support future shadcn/ui additions; existing buttons and cards are original source primitives, not generated shadcn components.

## Use with Claude Code

Start Claude Code from the repository root. Run `/dashboard-design Build an inventory dashboard using the existing components` or describe the dashboard you want in natural language. The project-local skill supplies implementation and review guidance. Other compatible agents can load `skills/dashboard-design/SKILL.md` using their own skill installation conventions. Copy the entire skill directory, including `references/`.

For skill changes, edit `skills/` first and run `npm run skills:sync`. Commit both copies. See [skill documentation](skills/dashboard-design/SKILL.md).

## Customize

- Change semantic CSS variables in `app/globals.css` for both themes.
- Replace the sample `Order` data source with your API response after validating its schema and normalizing dates and amounts to UTC and integer cents.
- Change the reference end date and period utilities for live use; keep chart and KPI aggregation consistent.
- Compose the components in a new route or template. Do not put secrets in client components. Add server-side authorization for real business data.

See [architecture notes](docs/architecture.md) and [metric definitions](docs/metrics.md).

## Roadmap

Analytics foundation → component library and registry → logistics/freight → CRM → e-commerce → finance → project management → administration. See [roadmap](docs/roadmap.md). Contributions addressing actual user needs are welcome.

## Contributing and security

Read [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), and [SECURITY.md](SECURITY.md). Open an issue before large changes. See [CHANGELOG.md](CHANGELOG.md) for development history.

## License

[MIT](LICENSE). Third-party dependencies retain their respective licenses. Open Dashboard Kit is independent and is not affiliated with Anthropic, Vercel or other tool vendors.
