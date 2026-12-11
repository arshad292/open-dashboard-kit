# Worked checks for dashboard testing

**Scenario.** Use an input with two paid rows, one refund, one missing amount, and a negative number to check that the totals align with documented scope.

**Boundary.** Use mocked provider tests for protocol failures and a separate opt-in check for a live paid endpoint. Keep credentials out of fixtures.

**Acceptance.** Test valid and malformed inputs, export semantics, accessible labels and reported test counts.

Record the fixture, command, expected behavior and actual result. When a result depends on an account or runtime unavailable to you, record that gap.
