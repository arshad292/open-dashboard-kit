---
name: dashboard-code-review
description: Review dashboard code for correctness, accessibility, security, maintainability and regressions. Use for PR review, release review, bug triage and test planning.
license: MIT
metadata:
  author: open-dashboard-kit
  version: "0.2.0"
---

# Dashboard Code Review

## Workflow

1. Inspect the existing project, user requirements and data contracts. Preserve existing working behavior.
2. Read the diff, surrounding code, tests, and requirements. Reproduce defects when feasible. Prioritize incorrect data, security, broken interactions, accessibility and regressions over stylistic preferences.
3. Verify filters, sorting, pagination and exports operate on the intended records. Check server authorization, untrusted input validation, CSV formula injection, timezone boundaries, theme hydration, dependency changes and test evidence. Separate confirmed findings from hypotheses.
4. Implement the smallest complete solution using existing primitives. Add tests that exercise the actual user workflow.
5. Report findings by severity with file references and reproducible examples. Run available tests and name blockers. Do not claim a build passed without evidence.

## Example

A CSV export that includes all records instead of filtered records is a correctness bug. A chart that counts pending orders as paid revenue is a high-priority reporting defect. Identify file, behavior, impact and minimal remediation.

## Quality gate

- [ ] Requirements, assumptions and data definitions are explicit.
- [ ] Implemented behavior matches the requested workflow.
- [ ] Relevant edge cases and regression tests are covered.
- [ ] Accessibility and responsive checks are recorded where relevant.
- [ ] Actual test results and unresolved limitations are reported; do not invent evidence.

Use the project's dashboard-design skill for overall page architecture. Do not push, deploy or change permissions without authorization.
