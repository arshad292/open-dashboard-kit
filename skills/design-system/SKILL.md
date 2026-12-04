---
name: design-system
description: Build or extend dashboard design tokens, themes, component primitives and reusable React APIs. Use when adding components, branding, dark mode or normalizing design inconsistencies.
license: MIT
metadata:
  author: open-dashboard-kit
  version: "0.2.0"
---

# Design System

## Workflow

1. Inspect the existing project, user requirements and data contracts. Preserve existing working behavior.
2. Inventory existing CSS variables and component APIs before introducing tokens. Separate semantic roles from raw palette values. Define background, surface, text, muted text, border, focus, status and chart roles; define both light and dark values.
3. Keep sizing and spacing consistent with an existing rhythm. Use composition rather than duplicated component variants. Provide typed props, sensible defaults, disabled and focus states. Preserve token backwards compatibility or document migrations.
4. Implement the smallest complete solution using existing primitives. Add tests that exercise the actual user workflow.
5. Check both themes, focus contrast, disabled semantics, narrow layouts, no hardcoded duplicate palette values, and a documented example for each exported primitive.

## Example

A status indicator accepts a semantic status and label; it uses status tokens plus text, not a hardcoded red/green color. A Card accepts content and className without imposing domain-specific layout.

## Quality gate

- [ ] Requirements, assumptions and data definitions are explicit.
- [ ] Implemented behavior matches the requested workflow.
- [ ] Relevant edge cases and regression tests are covered.
- [ ] Accessibility and responsive checks are recorded where relevant.
- [ ] Actual test results and unresolved limitations are reported; do not invent evidence.

Use the project's dashboard-design skill for overall page architecture. Do not push, deploy or change permissions without authorization.
