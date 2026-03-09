# Settings API - For CV link and other portfolio settings
# Works without MongoDB - returns fallback data if DB unavailable
from fastapi import APIRouter, HTTPException, Depends, Body
from app.api.v1.admin_auth import get_current_admin_user

router = APIRouter()

# Default settings (used when MongoDB is unavailable)
DEFAULT_SETTINGS = {
    "cv_link": "",
    "profile_photo": "/profile-new.png",
    "email": "pdrubo064@gmail.com",
    "phone": "+8801856365064",
    "github": "https://github.com/DruboPaul",
    "linkedin": "https://linkedin.com/in/drubo-paul",
    "location": "Uttara, Dhaka, Bangladesh",
    "orcid": "",
    "photo_x": 0,
    "photo_y": 0,
    "photo_scale": 1.0,
    "photo_bg_color": "#0a1628"
}

# Get settings (public - for frontend to fetch CV link)
@router.get("/")
async def get_settings():
    try:
        from app.db.mongo import db
        settings = await db.settings.find_one({"type": "global"})
        if not settings:
            return DEFAULT_SETTINGS
        settings["_id"] = str(settings["_id"])
        return settings
    except Exception as e:
        # Return default settings if database is unavailable
        print(f"DB unavailable, using defaults: {e}")
        return DEFAULT_SETTINGS

# Update settings (admin only)
@router.put("/")
async def update_settings(payload: dict = Body(...), current_user: dict = Depends(get_current_admin_user)):
    try:
        # Upsert - create if doesn't exist, update if exists
        payload["type"] = "global"
        
        # Check if database is connected
        from app.db.mongo import db
        
        await db.settings.update_one(
            {"type": "global"},
            {"$set": payload},
            upsert=True
        )
        settings = await db.settings.find_one({"type": "global"})
        if settings:
            settings["_id"] = str(settings["_id"])
        return settings or payload
    except Exception as e:
        print(f"Update settings failed: {e}")
        raise HTTPException(status_code=503, detail=f"Database unavailable for write: {str(e)}")
