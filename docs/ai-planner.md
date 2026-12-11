# Plan and review dashboards

Use the [browser planner](https://open-dashboard-kit.vercel.app/planner), the `open-dashboard-kit/agent` ESM entry, or the [MCP server](mcp.md). The same deterministic rules run without network access or an API key.

1. Describe the decision, audience and industry. Choose an objective such as trends or operations when the brief is ambiguous.
2. Optionally attach a fictional or authorized CSV or JSON dataset. The browser keeps input local. With no dataset the default can use designated synthetic fixtures for commerce, logistics and support. Set useDemoData to false through MCP to plan with no dataset.
3. Check the suggestions, date grain, missing values, duplicate rows and available metrics. ISO date strings are detected. The rules avoid common identifier fields as measures and favor simple charts with bounded cardinality. Numeric summaries are exploratory.
4. Review the configuration. Schema errors and missing required mappings block the MCP scaffold. Warnings call out narrower charts, excessive groups, rate-like totals, low contrast, and duplicate labels. Information hierarchy findings are suggestions based on visible layout parameters.
5. Export and review JSON or TSX. Import JSON into the existing builder to edit the layout. Install the React package in the project before compiling the TSX.

Review findings apply to the document and its mappings. Keyboard behavior, rendered visual quality, WCAG conformance, and the business meaning of a metric require further verification. Currency examples display USD. Ratios and date ranges may require custom interpretation.

## Optional model provider

The local CLI supports OpenAI and Anthropic through fixed vendor endpoints, and it can also plan with the deterministic rules.

```sh
node scripts/generate-dashboard.mjs local "Review freight cost and shipment exceptions"
# With the provider credential and ODK_AI_MODEL already in your process environment:
node scripts/generate-dashboard.mjs openai "Review freight cost and shipment exceptions"
node scripts/generate-dashboard.mjs anthropic "Review freight cost and shipment exceptions"
```

The explicit provider mode sends the brief and schema to the selected provider. It accepts no dataset argument, and its output is schema validated. Optional vendor API usage can be billable. For private prompts or a provider outage, choose local mode. Keep credentials out of the brief, configuration, logs and shell history.
