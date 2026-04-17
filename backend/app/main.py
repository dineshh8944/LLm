from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from .routes import interactions, hcps, agent
import os
from dotenv import load_dotenv

load_dotenv()

# ── CORS origins come from .env – never hardcoded ──────────────────────────
_raw_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173")
ALLOWED_ORIGINS = [o.strip() for o in _raw_origins.split(",")]

# ── Create DB tables on start-up ────────────────────────────────────────────
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI-First CRM HCP Module",
    docs_url="/docs",          # Swagger UI (disable in prod: docs_url=None)
    redoc_url=None,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,   # only the listed origins
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
    expose_headers=["Content-Type"],
)

app.include_router(interactions.router)
app.include_router(hcps.router)
app.include_router(agent.router)


@app.get("/")
def root():
    return {"message": "CRM HCP Module API is running ✅"}


@app.get("/health")
def health():
    return {"status": "ok"}