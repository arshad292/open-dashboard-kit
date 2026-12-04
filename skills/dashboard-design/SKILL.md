---
name: dashboard-design
description: Design, implement, refactor or review accessible responsive business dashboards, analytics screens, KPI cards, data tables and charts. Use when a user asks to build or improve a dashboard or reporting workspace in React, Next.js or a comparable frontend.
license: MIT
compatibility: Designed for Claude Code and other Agent Skills-compatible coding agents with repository access.
metadata:
  author: open-dashboard-kit
  version: "0.1.0"
---

# Dashboard design

Build a decision-support interface, not a decorative collection of cards. Prefer the existing project conventions over imposing a new stack. Do not invent business data or claim that checks were run when they were not.

## Workflow

1. Inspect the repository, framework, dependencies, existing components, tokens, data contracts and tests. Preserve working routes and conventions. Ask for missing business-critical definitions only when necessary; otherwise document assumptions.
2. Define the audience, primary decisions, KPI units, aggregation, period boundaries, empty/error states, permissions and data freshness. Use labeled synthetic data when no real dataset is supplied.
3. Sketch information architecture: navigation, page title and context, time controls, key metrics, diagnostic charts, then actionable detail. Prioritize a small number of meaningful metrics and direct labels.
4. Reuse existing primitives. Separate data normalization and calculation from presentation. Compose narrow typed components with explicit input props. In Next.js, use server components for static or server-only work and client components only where interaction requires them.
5. Implement responsive behavior and keyboard access together. Use semantic tokens in both themes; chart series colors must be distinguishable and supported by labels or patterns. Read [design guidance](references/design-guidance.md) for concrete examples.
6. Wire every visible action. Filter and export the same dataset shown by the table. Avoid disconnected buttons, fake loading states, fabricated metrics, and hidden inaccessible controls. Use server-side authorization for live data.
7. Run available lint, typecheck, unit tests and production build. Inspect desktop and mobile, both themes, keyboard navigation, empty states, and filter combinations. Report exact commands, results and blockers. Do not push or deploy without authorization.

## Implementation rules

- Keep data calculations pure and testable; handle zero denominators and missing observations explicitly. Do not use floating-point currency for aggregation when integer minor units suffice.
- Match chart type to the question: time series for trends, bars for ranking, donut only for a small part-to-whole comparison. Avoid misleading truncated axes for bars and avoid dual axes by default.
- Use one clear heading hierarchy; avoid excessive borders, saturated gradients, gratuitous animations and inconsistent spacing.
- Ensure text contrast, visible keyboard focus, accessible control names and logical tab order. For modal dialogs, use an established accessible primitive; restore focus on close.
- Support narrow layouts without page-wide horizontal scrolling; complex tables may have a labeled scroll region. Provide textual access to chart values.
- Never store secrets in client code or expose real personal data in fixtures. Do not add dependencies unnecessarily. Verify package compatibility from official documentation.

## Example requests

- "Build an inventory dashboard with low-stock alerts" → define stock thresholds and units; create summary cards, a ranked SKU table and status filters; include empty state and tests.
- "Improve this analytics page" → identify inconsistent date windows, inaccessible charts and unnecessary decorative elements; preserve working interactions; document the changes.
- "Add a logistics dashboard" → define on-time delivery denominator, exception status, time zone and shipment visibility; reuse existing layout and table components.

## Completion checklist

- [ ] Metric definitions and sample/live data source are explicit.
- [ ] Date range, KPI, chart and detail semantics agree.
- [ ] Actions work and disabled/empty/error states are meaningful.
- [ ] Responsive layout and both themes checked.
- [ ] Keyboard navigation, focus, labels, contrast and chart text alternatives checked.
- [ ] Relevant tests, lint, type checks and build run or blockers listed.
- [ ] Documentation explains how to reuse the feature and what is not yet supported.
