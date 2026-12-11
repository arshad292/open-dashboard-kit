---
name: data-integration
description: "Connect dashboards to validated REST, DRF, FastAPI, Supabase and JSON sources. Use when mapping remote data or designing loading, retry and empty behavior."
license: MIT
compatibility: "Agent Skills-compatible coding clients. Node.js 22+ for the toolkit CLI and tests."
metadata:
  author: open-dashboard-kit
  version: "0.5.0"
---

# Data Integration

## Workflow

1. Confirm API owner, user scope, response envelope and numeric/date units.
2. Start with a recorded fictional response. Use a bounded adapter, map flat fields and keep server secrets outside public code.
3. Exercise cancellation, loading, error, empty and retry before wiring a real tenant.

## Example

Map a DRF results list into records with team and open fields, then verify 18 and 12 produce an operations count of 30.

## Edge case

A new filter can supersede a previous fetch. Abort pending calls and discard late responses. Avoid exposing service role keys to the browser.

## Verification

Check fixture shape, timeout behavior, exact API scope, malformed responses and cancellation.

See [worked checks](references/worked-checks.md) and [reference sources](references/reference-sources.md).
