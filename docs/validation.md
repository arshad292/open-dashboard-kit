# Validation

The release gate uses the checked-in lockfile and runs unit tests, ESLint, TypeScript, a Next.js production build, and Playwright against that build.

```sh
npm ci
npm test
npm run lint
npm run typecheck
npm run build
npx playwright install chromium
npm run test:e2e
```

The unit tests cover aggregation, reporting windows, fixture consistency, CSV protection, stable row sorting, and Agent Skill synchronization. Browser coverage includes all seven dashboards and toolkit routes, keyboard command search and focus, mobile navigation, appearance, chart rendering, action queues, table filters, pagination, column visibility, CSV download, and clipboard source. Responsive tests check viewport overflow at 360 and 768 pixels, with desktop screenshots at 1440 pixels and mobile screenshots at 390 pixels.

The [GitHub Actions history](https://github.com/arshad292/open-dashboard-kit/actions) shows the outcome and screenshots for each commit. [Run 47412923802](https://github.com/arshad292/open-dashboard-kit/actions/runs/47412923802) is the verified baseline before the dashboard toolkit redesign. Browser checks cover Chromium workflows. A cross-browser and formal accessibility audit remain open.

To verify an already-running build, set `PLAYWRIGHT_BASE_URL`. To use an installed compatible Chromium browser, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE`.
