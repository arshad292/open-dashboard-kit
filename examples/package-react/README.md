# React + Vite package starter

Copy this directory outside the toolkit checkout. Install the release archive into the copy, then start Vite.

```sh
npm install /absolute/path/open-dashboard-kit-0.4.0.tgz
npm run dev
```

Open http://localhost:5173 for the support queue or http://localhost:5173/?connected to render the extension registry's connected widget. The default source is the local synthetic fixture. Set these variables in an .env.local file in the copy and restart Vite to change sources.

| Variable | Example |
| --- | --- |
| VITE_ODK_KIND | drf |
| VITE_ODK_ENDPOINT | http://127.0.0.1:4181/tickets/ |
| VITE_ODK_SUPABASE_PUBLISHABLE_KEY | A public sb_publishable_ key when using Supabase |

See the [backend examples](../data-sources/README.md) for REST, DRF, FastAPI, and Supabase setup. All Vite variables are public by design. Keep credentials for private APIs in your server environment and use a same-origin backend route. Run `npm run build` to compile and bundle.
