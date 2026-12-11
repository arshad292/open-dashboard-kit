# Agent Skills

The fourteen skills use the [Agent Skills specification](https://agentskills.io/specification). In Claude Code, launch from the repository and invoke `/dashboard-design` or any listed skill. For another compatible agent, copy the complete canonical skill folder using its documented installation method. No API key is required to read these skills; agent products may require their own subscriptions.

| Skill | Purpose |
|---|---|
| [dashboard-design](../skills/dashboard-design/SKILL.md) | Overall dashboard architecture and quality |
| [ui-ux-design](../skills/ui-ux-design/SKILL.md) | Design or review business dashboard user experience, information hierarchy, workflow navigation and interaction states. Use for dashboard layouts, usability reviews and visual refinements. |
| [design-system](../skills/design-system/SKILL.md) | Build or extend dashboard design tokens, themes, component primitives and reusable React APIs. Use when adding components, branding, dark mode or normalizing design inconsistencies. |
| [data-visualization](../skills/data-visualization/SKILL.md) | Choose, implement and review accessible dashboard charts, KPI metrics and data aggregation. Use for trend, comparison, distribution, breakdown and reporting visualizations. |
| [responsive-layout](../skills/responsive-layout/SKILL.md) | Build and test responsive dashboard navigation, grids, forms, cards, charts and tables. Use when implementing layouts for mobile, tablet and desktop or fixing overflow. |
| [dashboard-accessibility](../skills/dashboard-accessibility/SKILL.md) | Audit and improve dashboard accessibility, keyboard controls, semantic tables, charts, contrast and focus behavior. Use for accessibility fixes or WCAG-oriented review. |
| [dashboard-code-review](../skills/dashboard-code-review/SKILL.md) | Review dashboard code for correctness, accessibility, security, maintainability and regressions. Use for PR review, release review, bug triage and test planning. |
| [logistics-dashboard](../skills/logistics-dashboard/SKILL.md) | Build freight and shipment tracking dashboards with delivery KPIs, carrier performance, exception workflows and cost reporting. Use for logistics, transportation, warehouse and freight visibility interfaces. |
| [dashboard-generation](../skills/dashboard-generation/SKILL.md) | Generate, validate and export dashboard scaffolds. |
| [data-integration](../skills/data-integration/SKILL.md) | Map validated API responses into dashboard views. |
| [frontend-performance](../skills/frontend-performance/SKILL.md) | Measure startup and interaction performance in a reproducible production build. |
| [dashboard-testing](../skills/dashboard-testing/SKILL.md) | Verify schema, charts, interactions and distribution. |
| [dashboard-security-review](../skills/dashboard-security-review/SKILL.md) | Review data handling, credentials and MCP tool boundaries. |
| [component-development](../skills/component-development/SKILL.md) | Implement typed reusable components and verify their discoverability. |


Edit canonical files in `skills/`, run `npm run skills:sync`, then `npm test`. The tests check naming, metadata structure and mirror consistency; run skills-ref independently to validate against the specification. Contributions with real before/after examples and test evidence are welcome.
