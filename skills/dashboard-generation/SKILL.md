---
name: dashboard-generation
description: "Generate and validate dashboard plans and React scaffolds from a brief. Use for converting workflow requirements or synthetic datasets into Open Dashboard Kit configurations."
license: MIT
compatibility: "Agent Skills-compatible coding clients. Node.js 22+ for the toolkit CLI and tests."
metadata:
  author: open-dashboard-kit
  version: "0.5.0"
---

# Dashboard Generation

## Workflow

1. Identify the decision, audience, industry, time grain and data ownership.
2. Use plan_dashboard with a bounded, synthetic fixture. Read the recommendations and verify each mapping against the JSON schema.
3. Run validate_dashboard, resolve errors, and generate the TSX into a reviewed project location.

## Example

For a carrier operations dashboard, profile rows with UTC date, carrier, status and cost. Review the currency units and separate exception counts from freight-cost totals.

## Edge case

If there is no dataset, show an empty state or a clearly labeled synthetic demo. Never infer delivery SLA from shipment counts.

## Verification

Verify totals against fixture rows, route the TSX through React TypeScript, and inspect charts and table output on mobile.

See [worked checks](references/worked-checks.md) and [reference sources](references/reference-sources.md).
