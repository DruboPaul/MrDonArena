# CV Link API — Manage CV links (GDrive, etc.)
import os
from datetime import datetime
from fastapi import APIRouter, HTTPException, Body
from typing import Dict, Any

router = APIRouter()

# Schema for CV Versions in MongoDB
# Collection: settings (type="cv_versions")
# {
#   "type": "cv_versions",
#   "active_url": "https://...",
#   "versions": [
#       { "label": "Version 1", "url": "...", "date": "..." }
#   ]
# }

@router.get("/versions")
async def list_versions():
    """List all CV versions from MongoDB"""
    try:
        from app.db.mongo import db
        doc = await db.settings.find_one({"type": "cv_versions"})
        if not doc:
            return {"versions": [], "active": ""}
        
        # Ensure _id is string
        doc["_id"] = str(doc["_id"])
        return {
            "versions": doc.get("versions", []),
            "active": doc.get("active_url", "")
        }
    except Exception as e:
        # Fallback if DB invalid
        return {"versions": [], "active": "", "error": str(e)}

@router.post("/link")
async def save_cv_link(payload: Dict[str, str] = Body(...)):
    """Save a new CV Link"""
    url = payload.get("url")
    label = payload.get("label", "New Version")
    
    if not url:
        raise HTTPException(status_code=400, detail="URL is required")

    from app.db.mongo import db
    
    entry = {
        "label": label,
        "url": url,
        "date": datetime.now().isoformat()
    }

    # 1. Add to versions list & Set as active in cv_versions doc
    await db.settings.update_one(
        {"type": "cv_versions"},
        {
            "$push": {"versions": {"$each": [entry], "$position": 0}},
            "$set": {"active_url": url, "type": "cv_versions"}
        },
        upsert=True
    )

    # 2. Sync with GLOBAL settings & Hero Section (used by Hero component)
    await db.settings.update_one(
        {"type": "global"},
        {
            "$set": {
                "cv_link": url,
                "hero.cv_link": url  # Force update hero section specifically
            }
        },
        upsert=True
    )

    return {"message": "CV Link saved", "active": url}

@router.get("/active")
async def get_active_cv():
    """Get the currently active CV URL"""
    try:
        from app.db.mongo import db
        doc = await db.settings.find_one({"type": "cv_versions"})
        url = doc.get("active_url") if doc else None
        
        if url:
            return {"url": url, "active": url} # Return direct URL
            
        return {"url": "", "active": ""}
    except:
        return {"url": "", "active": ""}

@router.delete("/versions")
async def delete_version(url: str):
    """Delete a version by URL"""
    from app.db.mongo import db
    await db.settings.update_one(
        {"type": "cv_versions"},
        {"$pull": {"versions": {"url": url}}}
    )
    return {"message": "Deleted"}
