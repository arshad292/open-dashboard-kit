---
name: frontend-performance
description: "Measure dashboard startup and interaction performance. Use when adding charts, loading datasets, reducing bundle costs or assessing client-side rendering."
license: MIT
compatibility: "Agent Skills-compatible coding clients. Node.js 22+ for the toolkit CLI and tests."
metadata:
  author: open-dashboard-kit
  version: "0.5.0"
---

# Frontend Performance

## Workflow

1. Define a stable route, device profile and synthetic dataset before making changes.
2. Record production-build Lighthouse and initial gzip JavaScript. Check expanded routes, scrolling and layout shifts separately.
3. Split costly rendering only where loading states and interaction correctness remain intact.

## Example

Compare cold startup of the overview and builder. Delay chart renderer loading until it is needed, and verify that a low-end viewport can use the data table while it loads.

## Edge case

Record warm-cache changes separately. A localhost Lighthouse run is a repeatable lab sample and cannot stand in for field data.

## Verification

Record environment, dataset size, samples, LCP, TBT, CLS and bundle byte definition.

See [worked checks](references/worked-checks.md) and [reference sources](references/reference-sources.md).
