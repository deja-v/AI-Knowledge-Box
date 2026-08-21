from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.database import Base, engine
from app.models import Item, Chunk  # noqa: F401 — ensure tables are registered
from app.routers import ingest

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Turium AI", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ingest.router)


@app.get("/api/v1/health")
def health_check():
    return {"status": "ok"}
