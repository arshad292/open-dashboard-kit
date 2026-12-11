# Open Dashboard Kit

[![CI](https://github.com/arshad292/open-dashboard-kit/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/arshad292/open-dashboard-kit/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Open Dashboard Kit is a React dashboard toolkit with seven synthetic workspaces, 37 interactive component examples, a source registry, and fourteen portable Agent Skills.

[Dashboard builder](https://open-dashboard-kit.vercel.app/builder) · [Project overview](https://open-dashboard-kit.vercel.app/home) · [Live analytics](https://open-dashboard-kit.vercel.app/) · [Documentation](https://open-dashboard-kit.vercel.app/docs) · [Component catalog](https://open-dashboard-kit.vercel.app/components) · [GitHub releases](https://github.com/arshad292/open-dashboard-kit/releases)

## Build a dashboard

Open the [visual builder](https://open-dashboard-kit.vercel.app/builder) to arrange and resize widgets, import CSV or JSON, change appearance, save local copies, and export configuration, React/TypeScript source, or coding-agent prompts. See the [builder tutorial](docs/builder.md) and [JSON schema](public/schemas/dashboard-v1.json).

## Install into your project

Use Node.js 22 or later and React 19. Download the package archive from [GitHub releases](https://github.com/arshad292/open-dashboard-kit/releases) or build it locally using the commands below.

```sh
npm install ./open-dashboard-kit-0.5.0.tgz
npm exec -- odk list
npm exec -- odk skills dashboard-design
```

Import components from `open-dashboard-kit`, charts from `open-dashboard-kit/charts`, or dashboards from `open-dashboard-kit/templates`. Import `open-dashboard-kit/styles.css` once and apply the `odk` class to your document body. See the [quick start](https://open-dashboard-kit.vercel.app/docs/quickstart) and [public API](https://open-dashboard-kit.vercel.app/docs/api).

For source installation in a React project:

```sh
npx shadcn@4.24.1 add https://open-dashboard-kit.vercel.app/r/odk-button.json
npx shadcn@4.24.1 add https://open-dashboard-kit.vercel.app/r/odk-logistics.json
```

The [registry index](https://open-dashboard-kit.vercel.app/r/registry.json) lists all 15 items. To install without shadcn, use `npm exec -- odk add odk-button odk-data-table`. The bundled CLI provides a dry run, refuses to overwrite local edits, and prints the runtime dependencies to install.

## Build with a coding agent

Use the [browser planner](https://open-dashboard-kit.vercel.app/planner) with CSV or JSON, or register the local MCP server with your client. The deterministic planner requires no API credentials.

[Setup for Claude Code, Codex, Cursor, and VS Code](docs/mcp.md) · [Planner and optional providers](docs/ai-planner.md) · [Measured workflow benchmarks](docs/agent-benchmark.md) · [Machine-readable discovery](https://open-dashboard-kit.vercel.app/llms.txt)

## Integrate and extend

Explore the [template gallery](https://open-dashboard-kit.vercel.app/templates), [component playground](https://open-dashboard-kit.vercel.app/playground), and [data demo](https://open-dashboard-kit.vercel.app/integrations). Import typed adapters and plugin registration from `open-dashboard-kit/extensions`. The [public API](docs/public-api.md), [data integration guide](docs/integrations.md), and [release policy](docs/releasing.md) document versioning and the independent examples.

## Run or build from source

```sh
git clone https://github.com/arshad292/open-dashboard-kit.git
cd open-dashboard-kit
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). All data is fictional, using November 30, 2026 as the reference date. The demo requires no account, API key, or database.

To create a local archive:

```sh
npm run build:distribution
npm pack ./packages/dashboard-kit
```

[Examples](examples/) show package use in React and a registry-installed Next.js dashboard. [Architecture](docs/architecture.md), [validation](docs/validation.md), [project metrics](docs/project-metrics.md), and the [90-day roadmap](docs/roadmap.md) track design, checks, and maintenance.

## Use Agent Skills

Run `npm exec -- odk skills all` to install the full set into `.claude/skills/`, or add `--agent portable` to stage it in `.agents/skills/`. For other locations, copy whole skill folders with their references and follow your agent's documented project configuration. See the [agent guide](https://open-dashboard-kit.vercel.app/docs/agents).

## Quality checks

```sh
npm test
npm run lint
npm run typecheck
npm run build
npx playwright install chromium
npm run test:e2e
npm run test:mcp
npm run test:integration
```

[GitHub Actions](https://github.com/arshad292/open-dashboard-kit/actions) reports results and uploads the verified package and dashboard screenshots. [Contribute](CONTRIBUTING.md), review the [roadmap](docs/roadmap.md), or see the [changelog](CHANGELOG.md) and [security policy](SECURITY.md).

[MIT license](LICENSE). Dependencies retain their respective licenses.
