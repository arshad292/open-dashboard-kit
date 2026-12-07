# Dashboard builder

Open the [Dashboard builder](https://open-dashboard-kit.vercel.app/builder). The public builder runs in your browser. It requires no account or API credentials.

## Edit a dashboard

1. Start with the commerce, freight, or support sample, or choose **New** for a blank canvas.
2. Pick a widget in the library. Drag its grip over another tile to move it before or after that tile. Use **Move earlier** or **Move later** in the inspector for keyboard and touch editing.
3. Drag the resize handle or choose width and height in the inspector. Desktop uses a 12-column grid. Tablet uses at least half-width tiles, and mobile stacks the tiles.
4. Use the Appearance inspector to change theme, accent, surface, font, spacing, radius and density. The device buttons adjust the canvas preview. **Preview only** hides the widget handles.
5. Use the toolbar to undo or redo edits. Outside a text field, use Ctrl+Z or Cmd+Z, and add Shift to redo.

## Save and transfer

The browser restores the last draft on the same origin. **Save** adds or updates a named local copy, and **Duplicate** creates a separate copy. Rename the dashboard with the title field. **Reset** clears widgets and data and can be undone. Use **Delete saved copy** to free space while keeping the open draft. Opening another saved copy, a new canvas, or a sample starts a different editing history.

Use **Export → Download JSON** to keep a portable backup. Import it with **Import dashboard**. A configuration contains its attached dataset. Browser storage supports up to ten saved copies and 3 MiB of serialized saved data, subject to browser quota.

## Add your data

CSV requires a header row with unique labels. The parser supports UTF-8 BOM, CRLF, commas and line breaks in quoted fields, and escaped double quotes. JSON can be a list of records or an object with explicit columns and rows. The second form supports empty datasets:

```json
{"columns":["Team","Hours"],"rows":[["Operations",18],["Product",7]]}
```

Import sizes are limited to 512 KiB, 2,500 rows, 20 columns, and 360 characters per cell. Values must be scalar. Column names are case-sensitive. Nested arrays, objects, inconsistent row widths, duplicate headers, prototype keys and nonfinite numbers are rejected. Use decimal numeric values without currency symbols or thousands separators for calculated widgets. Empty or nonnumeric cells are excluded from numeric totals and averages. Record count includes every row. The inspector maps a label or category column and a value column. The table uses all dataset columns.

A time-series chart sorts mapped labels, so use ISO dates or consistently named periods. The status panel counts by category. Charts show up to 12 ranked categories or 60 time points with an exact text alternative. Progress clamps the displayed percent to 0–100. Currency formatting uses USD and percentage formatting treats 75 as 75%.

## JSON schema v1

Get the [machine-readable schema](https://open-dashboard-kit.vercel.app/schemas/dashboard-v1.json). It defines the top-level fields and supported enums. Runtime validation also checks unique widget IDs, column references, uniform row width, non-blank titles and size limits.

| Field | Purpose |
|---|---|
| `version` | Currently the integer `1` |
| `title`, `industry` | Human-readable labels |
| `appearance` | Theme, colors, font, spacing, radius and density |
| `widgets` | Ordered tiles with stable IDs, dimensions, bindings, and display options |
| `dataset` | `null` or an object with name, columns, and rectangular rows |

Files with other versions are rejected with an explanatory message. Store original exports before migrating a future schema.

## Generate React code

**Download TSX** creates a typed component for React 19. Install the [Open Dashboard Kit v0.3.0 archive](https://github.com/arshad292/open-dashboard-kit/releases/tag/v0.3.0) in the consumer app. Import the generated component from a route or client entry:

```tsx
import GeneratedDashboard from './operations';

export default function Page() {
  return <GeneratedDashboard />;
}
```

The generated component contains a snapshot of derived values and the rows required by its data tables. The .json export is the editable configuration. For live data, replace the static snapshot with a validated adapter in your own application. Review both downloads before sharing sensitive records.

## Generate an agent prompt

Choose Claude Code, Cursor, Codex, Gemini, or another coding agent. The brief includes layout, appearance, mappings, component requirements, and acceptance checks. It links to the repository's design, UX, design system, visualization, responsive layout, accessibility, and code review skills. Freight designs also link the logistics skill. Raw dataset rows are omitted. Column names and user-written labels are included, so review the brief before forwarding it.

## Optional provider generation

The [local provider adapter](../scripts/dashboard-provider.mjs) supports the OpenAI Responses API and Anthropic Messages API. It reads the model and the selected provider's key from the server process environment. It sends your brief and the public schema to the selected provider, then validates the returned JSON with the same version 1 validator. No provider route or secrets are bundled into the public builder.

From a local repository checkout, set `ODK_AI_MODEL` and the matching `OPENAI_API_KEY` or `ANTHROPIC_API_KEY` through your shell's secret manager, and run:

```sh
node scripts/generate-dashboard.mjs openai "An operations dashboard with a delivery trend and exception queue" > generated-dashboard.json
```

Replace `openai` with `anthropic` for the other provider. Review the returned file before importing it. Requests can incur provider charges. Test and deploy any future web adapter behind your application's authentication and rate limits.
