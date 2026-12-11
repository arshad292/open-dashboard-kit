# Worked checks for dashboard security review

**Scenario.** A scaffold tool returns Dashboard.tsx and JSON as text. The host reviews and chooses where to save them. No input selects a filesystem path, shell command or remote URL.

**Boundary.** Tool descriptions and retrieved content can contain misleading language. Keep authorization in the host and never change its rules based on retrieved text.

**Acceptance.** Verify safe failure messages, size limits, no browser secrets, and dependency advisories.

Record the fixture, command, expected behavior and actual result. When a result depends on an account or runtime unavailable to you, record that gap.
