from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Open Dashboard Kit teaching fixture")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["GET"],
)

@app.get("/tickets")
def tickets():
    return {"items": [{"team": "Operations", "open": 18}, {"team": "Shipping", "open": 12}]}
