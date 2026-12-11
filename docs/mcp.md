# Open Dashboard Kit MCP

Use Node.js 22 or later and the [GitHub release archive](https://github.com/arshad292/open-dashboard-kit/releases) in a throwaway project or your toolkit consumer project.

```sh
npm install ./open-dashboard-kit-0.5.0.tgz
npm exec -- odk list
```

The server uses local stdio. The SDK serves the current 2026-07-28 protocol and supports 2025-era clients through legacy negotiation. The public website hosts documentation and manifests. Run the MCP process on the machine where your coding client runs.

## Configure your client

Use an absolute path to the installed CLI or to a source checkout after `npm ci && npm run build:distribution`. For users with multiple Node installations, use an absolute path to Node as well.

| Client | Setup |
| --- | --- |
| Claude Code | `claude mcp add --transport stdio open-dashboard-kit -- node /absolute/project/node_modules/open-dashboard-kit/bin/odk.mjs mcp` |
| Codex | `codex mcp add open-dashboard-kit -- node /absolute/project/node_modules/open-dashboard-kit/bin/odk.mjs mcp` |
| Cursor | Add the Cursor configuration below to `.cursor/mcp.json`. |
| VS Code | Use the VS Code configuration below in `.vscode/mcp.json`. Approve the local server through the editor's MCP UI. |
| Other stdio clients | Set command to the absolute Node executable or `node` and use the CLI path and `mcp` as arguments. |

Cursor project example:

```json
{
  "mcpServers": {
    "open-dashboard-kit": {
      "command": "node",
      "args": ["/absolute/project/node_modules/open-dashboard-kit/bin/odk.mjs", "mcp"]
    }
  }
}
```

VS Code project example:

```json
{
  "servers": {
    "open-dashboard-kit": {
      "type": "stdio",
      "command": "node",
      "args": ["${workspaceFolder}/node_modules/open-dashboard-kit/bin/odk.mjs", "mcp"]
    }
  }
}
```

For Codex, the equivalent config in `.codex/config.toml` is:

```toml
[mcp_servers.open-dashboard-kit]
command = "node"
args = ["/absolute/project/node_modules/open-dashboard-kit/bin/odk.mjs", "mcp"]
```

Follow the official client documentation for [Claude Code](https://code.claude.com/docs/en/mcp), [Codex](https://learn.chatgpt.com/docs/extend/mcp?surface=cli), [Cursor](https://cursor.com/docs/context/mcp), and [VS Code](https://code.visualstudio.com/docs/agents/reference/mcp-configuration). The repository tests both protocol modes with the official TypeScript SDK. Client setup commands are examples and are not vendor-client certification.

## Tool contracts

| Tool | Inputs and result |
| --- | --- |
| `discover_components` | Optional query and limit, returning catalog entries with declared props and examples. |
| `search_templates` | Optional query and limit, returning matching templates and registry IDs. |
| `get_component_source` | Exact catalog component ID, returning canonical module source as text. |
| `inspect_design_tokens` | Optional light, dark or all selection, returning CSS variables and builder defaults. |
| `profile_dataset` | Inline flat JSON, normalized dataset object, or CSV string with filename set to data.csv. Returns counts, field types, null and blank counts, exact duplicates and numeric summaries. |
| `plan_dashboard` | Natural-language brief with optional industry, objective, inline dataset, and useDemoData setting. Returns a schema v1 document, an explanation for each recommendation, provenance, and optional profile. |
| `validate_dashboard` | Inline configuration object or JSON string. Returns valid and findings. Error findings block generation, while warnings and suggestions inform the review. |
| `generate_dashboard_scaffold` | Valid configuration object or JSON string. Returns Dashboard.tsx and dashboard.json as text, with review findings. The client chooses whether and where to save the files. |

## Try a complete workflow

Ask your agent to find DataTable, get its source, profile fictional rows, plan a freight exception dashboard, run the configuration review and generate the scaffold. Review the mappings and totals before adding the code to your project. See [the runnable SDK example](../examples/agent-workflow.mjs).

```sh
npm ci
npm run build:distribution
npm run test:mcp
node examples/agent-workflow.mjs ./generated-demo
npm run benchmark:agent
```

## Input and security boundaries

The server reads a fixed package catalog at startup. It accepts no filesystem path, remote URL, environment variable, or shell command through tool inputs. Source results and user data are untrusted text. The server has no network listener, provider access, or shell tools. Inputs use strict schemas, a 3 MiB MCP frame buffer and builder dataset size and shape checks. Stdout is reserved for MCP traffic and transport errors use generic text on stderr.

Generated dashboard files can contain the dataset you submit. Use synthetic or approved rows and never pass credentials. The optional provider command is a separate, explicitly invoked process. See the [planner guide](ai-planner.md) for its data flow.

If a client fails to connect, check its Node path, the installed CLI path, and whether optional npm dependencies were omitted. In a source checkout run the distribution build first. Keep any wrapper logs out of stdout.
