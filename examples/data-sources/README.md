# Local integration APIs

All records are synthetic. Install the Python dependencies in a virtual environment when testing the Python servers.

```sh
python -m venv .venv
. .venv/bin/activate
pip install -r examples/data-sources/requirements.txt
```

| Source | Start command from the repo root | Endpoint |
| --- | --- | --- |
| REST | `node examples/data-sources/rest.mjs` | http://127.0.0.1:4180/tickets |
| Django REST Framework | `python examples/data-sources/django_app.py` | http://127.0.0.1:4181/tickets/ |
| FastAPI | `python -m uvicorn fastapi_app:app --app-dir examples/data-sources --host 127.0.0.1 --port 4182` | http://127.0.0.1:4182/tickets |
| Supabase | Run the reviewed sample [SQL](supabase-demo.sql) in a development project | https://PROJECT.supabase.co/rest/v1/odk_demo_tickets?select=team,open |
| Static JSON | Vite serves the fixture in the React starter | http://localhost:5173/demo-tickets.json |

Set Vite public endpoint variables documented by the [React starter](../package-react/README.md). Use each process in a separate shell when testing multiple adapters. The example CORS configuration allows only the two Vite localhost origins on port 5173. For production, use deliberate origin and authorization policies, and keep private credentials server-side.
