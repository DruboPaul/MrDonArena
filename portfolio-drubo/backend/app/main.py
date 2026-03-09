# [PART 02] FastAPI main entry (updated to include uploads and settings)
from dotenv import load_dotenv
import os

# Load .env from backend directory
load_dotenv(os.path.join(os.path.dirname(__file__), '..', '.env'))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.v1 import projects, auth, uploads, settings, setup, admin_auth, content, cv_uploads

app = FastAPI(title="Portfolio API")

origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    os.getenv("FRONTEND_URL"), # Allow production frontend
    "*"  # Allow all origins for development (optional, remove for stricter security)
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(admin_auth.router, prefix="/v1/admin", tags=["admin"])  # Hardcoded admin login
app.include_router(auth.router, prefix="/v1/auth", tags=["auth"])    
app.include_router(projects.router, prefix="/v1/projects", tags=["projects"])    
app.include_router(uploads.router, prefix="/v1/uploads", tags=["uploads"])
app.include_router(settings.router, prefix="/v1/settings", tags=["settings"])    
app.include_router(setup.router, prefix="/v1/setup", tags=["setup"])
app.include_router(content.router, prefix="/v1/content", tags=["content"])  # Frontend content management
app.include_router(cv_uploads.router, prefix="/v1/cv", tags=["cv"])  # CV version management

@app.get('/')
async def root():
    return {"message": "Portfolio API is running. See /docs for API docs."}
