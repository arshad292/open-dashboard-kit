# Open Dashboard Kit

React components, prebuilt synthetic dashboards, shadcn source items, and Agent Skills. See the [installation and API documentation](https://open-dashboard-kit.vercel.app/docs).

```sh
npm install ./open-dashboard-kit-0.3.0.tgz
npm exec -- odk list
```

Import components from `open-dashboard-kit`, charts from `open-dashboard-kit/charts`, and templates from `open-dashboard-kit/templates`. Import `open-dashboard-kit/styles.css` once and put `class="odk"` on the document body so dialog and toast portals share the tokens. A `dark` class on the document or body enables dark tokens.

React 19 and React DOM 19 are peer dependencies. The package ships ESM and TypeScript declarations. Its templates use read-only synthetic data and it requires no Next.js runtime.

MIT © Open Dashboard Kit contributors.
