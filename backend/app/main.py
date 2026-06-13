import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import engine, Base
from . import models  # noqa: F401 – registers all ORM models with Base
from .routers import products, customers, orders, dashboard


# ── Startup / Shutdown ────────────────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create all tables on startup (safe to call repeatedly)
    Base.metadata.create_all(bind=engine)
    yield  # app runs here


# ── App ───────────────────────────────────────────────────────────────────────
app = FastAPI(
    title="Inventory & Order Management System",
    description="Production-ready REST API for products, customers and orders.",
    version="1.0.0",
    lifespan=lifespan,
)

# ── CORS ─────────────────────────────────────────────────────────────────────
origins = os.getenv("ALLOWED_ORIGINS", "*").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(products.router)
app.include_router(customers.router)
app.include_router(orders.router)
app.include_router(dashboard.router)


# ── Health ────────────────────────────────────────────────────────────────────
@app.get("/", tags=["Health"])
def root():
    return {"status": "ok", "message": "Inventory & Order Management API"}


@app.get("/health", tags=["Health"])
def health():
    return {"status": "healthy"}

