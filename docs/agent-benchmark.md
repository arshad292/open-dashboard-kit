# Agent workflow benchmark

Measured December 11, 2026 on Linux x64, Node.js 24.24.0, AMD EPYC 9V74. The official SDK client negotiated MCP 2026-07-28 over stdio with ten fresh server processes. Each process ran one tool listing and then all three synthetic tasks. Task order rotated between sessions. A task makes six real protocol calls and asserts the expected widget, valid configuration, and both scaffold files.

| Operation | Median | Min | Max | TSX + JSON bytes |
| --- | ---: | ---: | ---: | ---: |
| Start child process and negotiate | 225.73 ms | 168.47 ms | 270.85 ms | — |
| First tools/list after negotiation | 241.28 ms | 182.47 ms | 324.26 ms | — |
| Freight exceptions and carrier cost | 16.57 ms | 5.66 ms | 53.62 ms | 8,942 |
| Commerce revenue trend | 10.03 ms | 6.99 ms | 42.61 ms | 9,043 |
| Support queue comparison | 7.81 ms | 4.66 ms | 71.79 ms | 8,721 |

All 30 scripted tasks satisfied their assertions. This measures the production package's local MCP workflow and uses no live coding model. Model quality, response time, tokens, hosted usage, and user adoption are separate questions.

```sh
npm ci
npm run build:distribution
npm run benchmark:agent
```

Initial JavaScript in the production website, measured by gzipping the unique scripts present in route HTML. Assets fetched later by navigation, dynamic imports, and RSC payloads are outside this measurement.

| Route | Initial gzip JS |
| --- | ---: |
| /planner | 233,588 bytes |
| /skills | 215,305 bytes |
| /docs/mcp | 214,822 bytes |

Reproduce with a running production build and `node scripts/measure-initial-js.mjs /planner /skills /docs/mcp`.
