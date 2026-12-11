# Open Dashboard Kit

React components, prebuilt synthetic dashboards, shadcn source items, and Agent Skills. See the [installation and API documentation](https://open-dashboard-kit.vercel.app/docs).

Download the archive from the [GitHub release](https://github.com/arshad292/open-dashboard-kit/releases) into an empty download folder or use its exact filename.

```sh
npm install ./open-dashboard-kit-*.tgz
npm exec -- odk list
```

Import components from `open-dashboard-kit`, charts from `open-dashboard-kit/charts`, templates from `open-dashboard-kit/templates`, and adapters and plugin registration from `open-dashboard-kit/extensions`. Import `open-dashboard-kit/styles.css` once and put `class="odk"` on the document body so dialog and toast portals share the tokens. A `dark` class on the document or body enables dark tokens.

Run `odk mcp` from a compatible stdio client. Import the deterministic planner and validator from `open-dashboard-kit/agent`. [MCP setup](https://open-dashboard-kit.vercel.app/docs/mcp)

React 19 and React DOM 19 are peer dependencies. The package ships ESM and TypeScript declarations. Its templates use read-only synthetic data and it requires no Next.js runtime.

MIT © Open Dashboard Kit contributors.
