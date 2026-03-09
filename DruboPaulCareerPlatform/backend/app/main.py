from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.trustedhost import TrustedHostMiddleware
from app.core.config import settings
from app.api.api_v1.api import api_router
from fastapi import Request, Response
from fastapi.responses import JSONResponse
from app.db.session import init_db
from app.services.notification_scheduler import start_notification_scheduler
import asyncio
from app.models.academic import University, AcademicUniversityRead, Professor, AcademicProfessorRead, ProfessorUpdate
from app.models.document_checklist import DocumentItem
from app.models.supervisor import Supervisor
from app.models.application_professor import ApplicationProfessor
from app.models.opportunity import Opportunity, OpportunityRequiredDocument, OpportunitySave
from app.models.job import Job
from app.models.hr_contact import HRContact
from app.models.project import Project

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

# PHASE 6B FIX: Explicit Startup Validation
if settings.SECRET_KEY == "CHANGEME_SUPER_SECRET":
    import logging
    logging.warning("⚠️ SECURITY WARNING: Using default SECRET_KEY. Change this in production!")

# Set all CORS enabled origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=[str(origin) for origin in settings.BACKEND_CORS_ORIGINS],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    
    # Fix: FastAPI's trailing-slash redirects use http:// behind Railway's reverse proxy.
    # Rewrite any http:// redirect Location to https:// to prevent Mixed Content errors.
    if response.status_code in (301, 302, 307, 308):
        location = response.headers.get("location", "")
        if location.startswith("http://") and "localhost" not in location:
            response.headers["location"] = location.replace("http://", "https://", 1)
    
    return response

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    # Log the full error internally
    import logging
    logging.error(f"Unhandled error: {exc}", exc_info=True)
    # Return sanitized message to user
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal Server Error. Please contact support if the problem persists."},
    )

@app.on_event("startup")
async def on_startup():
    init_db()
    
    # Start Unified Notification Service
    asyncio.create_task(start_notification_scheduler())

app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/")
def root():
    return {"message": "Welcome to Drubo Paul Career Platform API"}

# Centralized Model Rebuild for consolidated models
University.model_rebuild()
AcademicUniversityRead.model_rebuild()
Professor.model_rebuild()
AcademicProfessorRead.model_rebuild()
ProfessorUpdate.model_rebuild()
