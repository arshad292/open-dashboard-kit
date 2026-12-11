---
name: dashboard-testing
description: "Test dashboard schemas, data mappings, charts, exports and browser interaction. Use when adding a component, an MCP tool or a regression fix."
license: MIT
compatibility: "Agent Skills-compatible coding clients. Node.js 22+ for the toolkit CLI and tests."
metadata:
  author: open-dashboard-kit
  version: "0.5.0"
---

# Dashboard Testing

## Workflow

1. Define the invariant and a small fixture with a manual expected value.
2. Add an appropriate unit or browser test, then run the production flow and distribution check.
3. Record behavior for keyboard selection, mobile layout, invalid imports and exported data.

## Example

Use an input with two paid rows, one refund, one missing amount, and a negative number to check that the totals align with documented scope.

## Edge case

Use mocked provider tests for protocol failures and a separate opt-in check for a live paid endpoint. Keep credentials out of fixtures.

## Verification

Test valid and malformed inputs, export semantics, accessible labels and reported test counts.

See [worked checks](references/worked-checks.md) and [reference sources](references/reference-sources.md).
