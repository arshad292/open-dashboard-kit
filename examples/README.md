# Integration examples

These two independent applications use synthetic data. Run examples from a **copy outside this repository** when testing them by hand.

| Example | Workflow |
|---|---|
| `package-react` | Install the release tarball into React + Vite, sort and filter a support queue, and download CSV. |
| `registry-next` | Install the freight template into Next.js using shadcn, inspect the exception queue, and filter or export shipments. |

Build and verify both examples from the toolkit checkout with `npm run build:distribution && npm run test:integration`. The integration runner packs the package, installs it into an independent temporary directory, and uses the real shadcn CLI to add the registry files to a second project.

## React package

Copy `package-react` outside the repository, then run `npm install /absolute/path/open-dashboard-kit-0.4.0.tgz` and `npm run dev` in that copy.

The React starter also has a [connected example](package-react/) with static JSON, REST, Django REST Framework, FastAPI, and Supabase configurations. Run the [synthetic APIs](data-sources/) separately.

## shadcn registry

Copy `registry-next` outside the repository and run:

```sh
npm install
npx shadcn@4.24.1 add https://open-dashboard-kit.vercel.app/r/odk-logistics.json
npm run dev
```

The example imports `odk/styles.css` and puts `odk` on the document body. The registry writes source under `odk/` so that it can coexist with your existing shadcn components.
