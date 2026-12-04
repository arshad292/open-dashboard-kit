# Architecture

Open Dashboard Kit uses a Next.js App Router application, server-rendered routes, and shared client components for workspace state and interaction.

| Layer | Responsibilities |
|---|---|
| `app/` | Routes, metadata, global tokens, layout and route feedback |
| `components/navigation/` | Workspace shell, shared navigation, command search and demo preferences |
| `components/ui/` | Typed form, dialog, feedback, and layout components |
| `components/charts/`, `components/tables/` | Accessible chart perspectives and the reusable table |
| `lib/` | Fixtures, domain views, metric calculations, sort logic and CSV serialization |
| `templates/analytics/` | Commerce dashboard and date-window orchestration |

The dashboard owns the data scope. Pure data functions normalize and aggregate records. Rendering components receive explicit inputs. Domain views extend the shared model with category comparisons, focused queues, and a second diagnostic chart. The analytics view keeps its date-driven KPI calculations independent of the order explorer.

The catalog statically renders an allowlisted set of component modules as source examples. Recharts provides chart rendering and Radix Dialog handles modal focus. next-themes persists the appearance preference. Demo search indexes the workspace routes and key workflow terms; it does not index external data.

Replace fixtures with validated server-side adapters for a real deployment. Preserve unit, currency, and date definitions and enforce permissions before shaping records for the client.

Eight canonical skills live under `skills/`. The project-local `.claude/skills/` copies are synchronized and checked in the test suite.
