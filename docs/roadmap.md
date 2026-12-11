# 90-day maintenance roadmap

| Window | Work | Completion evidence |
| --- | --- | --- |
| Days 1–30 | Triage real install feedback weekly, record an install failure reproduction for each accepted bug, complete [keyboard and screen-reader passes](https://github.com/arshad292/open-dashboard-kit/issues/1) on core routes, and document a patch release. | Open issue triage notes, browser/assistive technology matrix, and a verified patch artifact if warranted. |
| Days 31–60 | Design [paginated adapters](https://github.com/arshad292/open-dashboard-kit/issues/2) with cancellation and tenant-scoped examples, collect feedback on the plugin API, and validate npm publisher and Vercel Git integration permissions. | Tested cursor example, documented extension decisions, and verifiable publication or specific account blockers. |
| Days 61–90 | Review public APIs against incoming usage, prioritize reported accessibility and starter issues, and repeat cold-load measurements using a consistent baseline. | Changelog, updated examples, and a published measurement comparison. |

Maintain MIT licensing and disclose reproduced security issues through the documented reporting channel. Report available public project metrics with timestamps and their definitions. Clean-install reports and actionable feedback are the primary launch signals.


## Agent workflows

- Verify native MCP setup in more client versions and document compatibility changes with each supported revision.
- Collect real feedback on recommendation rules, date grain, timezones, currency and ratios.
- Measure representative agent-assisted tasks with explicit success criteria and report model-specific results separately from protocol benchmarks.
