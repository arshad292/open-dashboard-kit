# Architecture

Start with a single Next.js app and colocated source components, rather than a monorepo. Move stable reusable components into a package or shadcn registry when consumers need independent distribution. `components.json` provides shadcn-compatible paths, not a claim that generated components are already installed.

Data flows from `lib/analytics.mjs` through the analytics template into typed presentation components. The adjacent declaration file describes the JavaScript module so the same logic can be tested with the built-in Node runner and consumed by TypeScript without an extra test dependency. A selected period updates all dashboard metrics; table-specific filters only change table rows and exports. The data model is entirely synthetic and uses no network calls. Future live adapters should run on the server, validate external payloads and enforce permissions before returning data to clients.

The layout uses CSS custom properties shared with Tailwind's theme. Radix Dialog supplies the mobile navigation focus trap. next-themes manages persistence; initial theme follows the system. Charts use Recharts and provide text alternatives. Native table and form elements support keyboard interaction. Accessibility conformance still requires an audit.

The canonical skill is under `skills/`; the checked-in `.claude/skills/` mirror lets Claude Code discover it without a setup step. A synchronization script and tests detect drift.
