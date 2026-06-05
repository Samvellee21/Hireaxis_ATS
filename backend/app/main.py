from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
import os

from app.database import connect_db, close_db, get_db
from app.config import settings
from app.routers import auth, jobs, candidates, interviews, dashboard, naukri, email_hub

async def _seed_admin():
    db = get_db()
    if await db.users.count_documents({}) == 0:
        from app.services.auth_service import hash_password
        import time
        await db.users.insert_one({
            "name": "Admin",
            "email": "admin@swiftats.com",
            "password_hash": hash_password("admin123"),
            "role": "admin",
            "active": True,
            "created": time.time() * 1000
        })

@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_db()
    os.makedirs(settings.upload_dir, exist_ok=True)
    await _seed_admin()
    yield
    await close_db()

app = FastAPI(
    title="Swift ATS - Spritle Software",
    description="Applicant Tracking System REST API",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc"
)

_cors_origins = [
    settings.frontend_url,
    "http://localhost:5500",
    "http://127.0.0.1:5500",
    "http://localhost:3000",
]
# Support comma-separated list of extra origins via FRONTEND_URL
if "," in settings.frontend_url:
    _cors_origins = [o.strip() for o in settings.frontend_url.split(",")]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs(settings.upload_dir, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.upload_dir), name="uploads")

app.include_router(auth.router,       prefix="/api/auth",       tags=["Auth"])
app.include_router(jobs.router,       prefix="/api/jobs",       tags=["Jobs"])
app.include_router(candidates.router, prefix="/api/candidates", tags=["Candidates"])
app.include_router(interviews.router, prefix="/api/interviews", tags=["Interviews"])
app.include_router(dashboard.router,  prefix="/api/dashboard",  tags=["Dashboard"])
app.include_router(naukri.router,     prefix="/api/naukri",     tags=["Naukri"])
app.include_router(email_hub.router,  prefix="/api/email",      tags=["Email Hub"])

@app.get("/", tags=["Health"])
async def root():
    return {"status": "ok", "app": "Swift ATS", "version": "1.0.0"}

@app.get("/health", tags=["Health"])
async def health():
    return {"status": "healthy"}
