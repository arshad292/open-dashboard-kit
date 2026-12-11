# Worked checks for dashboard generation

**Scenario.** For a carrier operations dashboard, profile rows with UTC date, carrier, status and cost. Review the currency units and separate exception counts from freight-cost totals.

**Boundary.** If there is no dataset, show an empty state or a clearly labeled synthetic demo. Never infer delivery SLA from shipment counts.

**Acceptance.** Verify totals against fixture rows, route the TSX through React TypeScript, and inspect charts and table output on mobile.

Record the fixture, command, expected behavior and actual result. When a result depends on an account or runtime unavailable to you, record that gap.
