---
name: ui-ux-design
description: Design or review business dashboard user experience, information hierarchy, workflow navigation and interaction states. Use for dashboard layouts, usability reviews and visual refinements.
license: MIT
metadata:
  author: open-dashboard-kit
  version: "0.2.0"
---

# Ui Ux Design

## Workflow

1. Inspect the existing project, user requirements and data contracts. Preserve existing working behavior.
2. Identify the primary user, their repeated tasks, the decision they need to make and the information required. Map task paths before designing screens. Distinguish global navigation from local controls. Prioritize one primary action per workflow; hide secondary actions without making them undiscoverable.
3. Use clear language, consistent control labels, visible active navigation, stable layouts and meaningful feedback. Design loading, empty, permission-denied, error and success states separately. Avoid placeholder buttons, unlabeled icons and destructive actions without appropriate review.
4. Implement the smallest complete solution using existing primitives. Add tests that exercise the actual user workflow.
5. Check task completion with keyboard and touch, verify actual action effects, review 360px and 1440px layouts, and document unresolved usability issues.

## Example

A shipment exceptions page should show severity, owner, next action and age before secondary carrier details. A CRM pipeline should let users find an overdue deal without navigating multiple screens.

## Quality gate

- [ ] Requirements, assumptions and data definitions are explicit.
- [ ] Implemented behavior matches the requested workflow.
- [ ] Relevant edge cases and regression tests are covered.
- [ ] Accessibility and responsive checks are recorded where relevant.
- [ ] Actual test results and unresolved limitations are reported; do not invent evidence.

Use the project's dashboard-design skill for overall page architecture. Do not push, deploy or change permissions without authorization.
