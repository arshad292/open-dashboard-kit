---
name: data-visualization
description: Choose, implement and review accessible dashboard charts, KPI metrics and data aggregation. Use for trend, comparison, distribution, breakdown and reporting visualizations.
license: MIT
metadata:
  author: open-dashboard-kit
  version: "0.2.0"
---

# Data Visualization

## Workflow

1. Inspect the existing project, user requirements and data contracts. Preserve existing working behavior.
2. Start with the analytical question and define units, denominator, time zone, period bounds, missing values and aggregation. Reconcile every visualization with the underlying dataset and distinguish unknown from zero.
3. Use lines or areas for ordered time, bars for category comparisons, and limited slices for part-to-whole. Use a zero baseline for bar length and explicit labels for rates. Keep monetary totals in integer minor units; format only on output. Provide table or text alternatives and avoid color-only encodings.
4. Implement the smallest complete solution using existing primitives. Add tests that exercise the actual user workflow.
5. Test empty data, zero denominators, negative values where valid, long labels, date boundaries and totals. Compare chart sums against independent aggregation.

## Example

Delivery rate is on-time delivered shipments divided by delivered shipments with known promised dates; exclude unresolved shipments and label denominator. A zero denominator displays N/A, not 0%.

## Quality gate

- [ ] Requirements, assumptions and data definitions are explicit.
- [ ] Implemented behavior matches the requested workflow.
- [ ] Relevant edge cases and regression tests are covered.
- [ ] Accessibility and responsive checks are recorded where relevant.
- [ ] Actual test results and unresolved limitations are reported; do not invent evidence.

Use the project's dashboard-design skill for overall page architecture. Do not push, deploy or change permissions without authorization.
