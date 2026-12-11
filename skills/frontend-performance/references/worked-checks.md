# Worked checks for frontend performance

**Scenario.** Compare cold startup of the overview and builder. Delay chart renderer loading until it is needed, and verify that a low-end viewport can use the data table while it loads.

**Boundary.** Record warm-cache changes separately. A localhost Lighthouse run is a repeatable lab sample and cannot stand in for field data.

**Acceptance.** Record environment, dataset size, samples, LCP, TBT, CLS and bundle byte definition.

Record the fixture, command, expected behavior and actual result. When a result depends on an account or runtime unavailable to you, record that gap.
