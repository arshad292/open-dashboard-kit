---
name: dashboard-code-review
description: "Review dashboard code for correctness, regressions, accessibility, performance, dependency security and maintainability. Use for PR review, release checks, fixture and CSV validation."
license: MIT
metadata:
  author: open-dashboard-kit
  version: "0.3.0"
---

# Dashboard Code Review

## Workflow

1. Inspect the existing routes, data model, UI primitives, and tests. Identify the user decision and preserve current working behavior.
2. Trace scope through filter, sort, pagination and export. Assert exported rows match all selected records across pages, in order, with visible columns only. Inspect generated CSV bytes.
3. Validate the edge cases below in the existing setup. Run the appropriate unit and browser checks and record the evidence.
4. Use the [implementation reference](references/implementation.md) when writing or reviewing the workflow. Keep permissions, mutations, deployment, and secrets in the host application's authorized boundaries.

## Example · Review a CSV export change

A regression exports all records even after selecting a status and hiding a column. Trace scope through filter, sort, pagination and export. Assert exported rows match all selected records across pages, in order, with visible columns only. Inspect generated CSV bytes.

## Edge cases

Try an empty result, a formula-like cell with leading whitespace, a quoted multiline customer, and a negative numeric value.

## Quality checklist

- [ ] Adversarial source data stays inert in CSV.
- [ ] The installed tarball resolves runtime and type exports.
- [ ] Every release claim points to a reproducible check.
- [ ] Report exact checks and any uncovered paths.

See the [worked example](references/implementation.md) for implementation decisions and acceptance criteria.
