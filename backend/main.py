from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os

from database import engine, Base
import models_import  # Essential to register models for schema generation

# Import routers
from auth.router import router as auth_router
from admin.router import router as admin_router
from donations.router import router as donations_router
from volunteers.router import router as volunteers_router
from inventory.router import router as inventory_router
from reports.router import router as reports_router
from events.router import router as events_router
from receipts.router import router as receipts_router
from analytics.router import router as analytics_router

# Auto-create tables (SQLite local dev or initial DB setup fallback)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="NGO Donation & Management System API",
    description="Backend API services managing NGO audits, donations, events, inventory, and volunteer scheduling.",
    version="1.0.0"
)

# CORS Policy configuration
origins = [
    "http://localhost:5173",  # Default Vite React port
    "http://localhost:3000",
    "*",                      # Support wide deployments
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# API Router Inclusions
app.include_router(auth_router, prefix="/api")
app.include_router(admin_router, prefix="/api")
app.include_router(donations_router, prefix="/api")
app.include_router(volunteers_router, prefix="/api")
app.include_router(inventory_router, prefix="/api")
app.include_router(reports_router, prefix="/api")
app.include_router(events_router, prefix="/api")
app.include_router(receipts_router, prefix="/api")
app.include_router(analytics_router, prefix="/api")

@app.get("/")
def read_root():
    return {
        "message": "Welcome to the NGO Donation & Management System API",
        "docs_url": "/docs",
        "status": "online"
    }
