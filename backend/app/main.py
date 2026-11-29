from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.routers import auth, tickets


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create database tables for local development.
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="HelpDesk Pro API",
    version="0.1.0",
    description="Multi-tenant support ticketing SaaS API",
    lifespan=lifespan,
)

# Allow the local React frontend to call the backend.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/v1")
app.include_router(tickets.router, prefix="/api/v1")


@app.get("/health", tags=["operations"])
def health():
    return {"status": "ok"}
