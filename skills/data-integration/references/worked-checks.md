# Worked checks for data integration

**Scenario.** Map a DRF results list into records with team and open fields, then verify 18 and 12 produce an operations count of 30.

**Boundary.** A new filter can supersede a previous fetch. Abort pending calls and discard late responses. Avoid exposing service role keys to the browser.

**Acceptance.** Check fixture shape, timeout behavior, exact API scope, malformed responses and cancellation.

Record the fixture, command, expected behavior and actual result. When a result depends on an account or runtime unavailable to you, record that gap.
