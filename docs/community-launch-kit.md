# Community launch drafts

Prepared for maintainer review. Confirm the final release links before publishing.

## LinkedIn

I built Open Dashboard Kit for developers who regularly start a React project with the same dashboard tasks: a filterable table, stateful charts, and a responsive layout. The kit includes seven synthetic dashboard examples, a visual builder that exports React and TypeScript, and a registry for copying individual components into your project. This release adds independent integration examples and a typed extension API.

Try the [builder](https://open-dashboard-kit.vercel.app/builder) or the [component playground](https://open-dashboard-kit.vercel.app/playground). If you try an example, which step took the longest or sent you looking for documentation?

## Reddit

**Suggested title**: Open-source React dashboard kit with a visual builder and a shadcn registry. Looking for install feedback

I maintain [Open Dashboard Kit](https://github.com/arshad292/open-dashboard-kit). I am looking for feedback from developers who have integrated dashboards into an existing React app. You can try a [component playground](https://open-dashboard-kit.vercel.app/playground), export a dashboard from the [builder](https://open-dashboard-kit.vercel.app/builder), or install just the data table with shadcn. All public demos use synthetic data.

If you test it, I would appreciate your React stack and one point where the installation instructions or API were unclear. GitHub issues with a short reproduction are welcome. Check the community’s self-promotion rules before posting.

## DEV Community article

**Title**: From a dashboard sketch to a typed React application

1. Choose a synthetic workspace or start a blank dashboard in the [builder](https://open-dashboard-kit.vercel.app/builder).
2. Add a KPI, table, and chart. Bind the chart to label and value fields, then export TSX and JSON.
3. Install the release archive in a React 19 project, import the kit stylesheet, add the odk class, and render the exported component. Follow the [installation guide](https://open-dashboard-kit.vercel.app/docs/installation).
4. Add a static JSON data source to the independent starter. Change to the REST, DRF or FastAPI example without replacing your React views. Use the [adapter guide](integrations.md) to map remote response shapes and confirm empty and retry states.
5. Try the [playground](https://open-dashboard-kit.vercel.app/playground) to compare copied code with your installed components. Report integration friction or undocumented behavior with your framework and package versions.

## Product Hunt listing

**Name**: Open Dashboard Kit
**Tagline**: Build, preview, and export React dashboards
**Description**: An MIT-licensed React toolkit for creating dashboards with reusable components, a visual builder, seven synthetic template workspaces, and a shadcn source registry. Export dashboard configurations or TSX, try the component controls in a playground, and connect data through typed adapters.

## Onboarding tutorial to share

Start with [the browser quickstart](https://open-dashboard-kit.vercel.app/docs/quickstart), then choose [the shadcn gallery](https://open-dashboard-kit.vercel.app/templates) for a source install or the [package example](../examples/package-react/) for typed imports. Use [the integration walkthrough](integrations.md) to replace fixture data and the [contribution guide](../CONTRIBUTING.md) to report the first unexpected step.
