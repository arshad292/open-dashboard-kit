---
name: component-development
description: "Design, implement and package reusable dashboard components. Use when expanding Open Dashboard Kit React exports, props, tokens and registry items."
license: MIT
compatibility: "Agent Skills-compatible coding clients. Node.js 22+ for the toolkit CLI and tests."
metadata:
  author: open-dashboard-kit
  version: "0.5.0"
---

# Component Development

## Workflow

1. Start from a concrete use case and inspect existing public components and design tokens.
2. Define typed props, support relevant native semantics, and verify controlled, empty and error states.
3. Update the component catalog and exercise a clean package or registry install.

## Example

When extending the data table, keep row identity and the public sort contract stable. Verify both visible page rows and the complete filtered CSV output.

## Edge case

A controlled prop must remain controlled through loading and retries. Include a readable empty path and preserve focus interactions.

## Verification

Check public types, keyboard behavior, token contrast, ESM declarations, manifest metadata and scoped CSS.

See [worked checks](references/worked-checks.md) and [reference sources](references/reference-sources.md).
