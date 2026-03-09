# Content API - Manage all frontend content (text, colors, backgrounds)
from fastapi import APIRouter, HTTPException, Body
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from app.db.mongo import db

router = APIRouter()

# Default content structure (Fallback if DB is empty)
DEFAULT_CONTENT = {
    "hero": {
        "title": "Hi, I'm {Drubo Paul}",
        "subtitle": "Geospatial Data Scientist",
        "description": "Building Intelligent Spatial Systems & Scalable GIS Applications",
        "button1_text": "View CV",
        "button2_text": "View Projects",
        "background_color": "#071027",
        "background_image": "",
        "text_color": "#ffffff"
    },
    "about": {
        "title": "About me",
        "bio": "I am a Geospatial Data Scientist specializing in spatial analytics, remote sensing, and intelligent geospatial system development. I currently work as a GIS Analyst at the Institute of Water Modelling (IWM) in Dhaka, Bangladesh, contributing to flood monitoring, environmental assessment, and decision-support workflows.\\n\\nI combine advanced geospatial analysis with application development skills to build scalable GIS platforms and data-driven spatial solutions. My expertise spans ArcGIS, satellite image processing, Python-based geoprocessing, and interactive geospatial application deployment.\\n\\nI am passionate about transforming complex spatial datasets into practical, real-world solutions that support infrastructure planning, environmental sustainability, and operational decision-making.",
        "profile_image": "",
        "background_color": "#071027",
        "background_image": "",
        "text_color": "#ffffff"
    },
    # ... (Reduced defaults for brevity, DB should have data)
    "contact": {
        "email": "pdrubo064@gmail.com",
        "github": "https://github.com/DruboPaul",
        "linkedin": "https://linkedin.com/in/drubo-paul"
    }
}

class DriveFolder(BaseModel):
    name: str
    url: str
    id: Optional[str] = None

async def get_content_from_db():
    try:
        doc = await db.settings.find_one({"type": "global"})
        if doc:
            doc.pop("_id", None)
            return doc
    except Exception as e:
        print(f"DB Error: {e}")
    return DEFAULT_CONTENT

@router.get("/")
async def get_all_content():
    """Get all frontend content"""
    return await get_content_from_db()

@router.get("/{section}")
async def get_section_content(section: str):
    """Get content for a specific section"""
    content = await get_content_from_db()
    if section not in content:
        raise HTTPException(status_code=404, detail=f"Section '{section}' not found")
    return content[section]

@router.put("/{section}")
async def update_section_content(section: str, data: Dict[str, Any] = Body(...)):
    """Update content for a specific section"""
    
    # Validation logic from original...
    valid_sections = ['hero', 'about', 'skills', 'projects', 'experience', 'contact', 'navigation', 'drive_folders', 'database']
    if section not in valid_sections:
         # It might be a new section, but let's be careful. 
         # For now allow dynamic sections if needed, or strict check.
         pass 

    try:
        # Use dot notation for efficient partial updates
        update_key = f"{section}"
        
        await db.settings.update_one(
            {"type": "global"},
            {"$set": {update_key: data}},
            upsert=True
        )
        
        return {"message": f"Section '{section}' updated successfully", "data": data}
    except Exception as e:
        # FALLBACK: If DB is down, try to save critical settings (like database config) to local file
        if section == 'database':
            try:
                import json
                import os
                CONTENT_FILE = os.path.join(os.path.dirname(__file__), '..', '..', 'content.json')
                
                # Load existing or create new
                file_content = {}
                if os.path.exists(CONTENT_FILE):
                    with open(CONTENT_FILE, 'r', encoding='utf-8') as f:
                        file_content = json.load(f)
                
                # Update database section
                file_content['database'] = data
                
                with open(CONTENT_FILE, 'w', encoding='utf-8') as f:
                    json.dump(file_content, f, indent=4)
                
                # Try to reload connection immediately
                try:
                    from app.db.mongo import reload_connection
                    reload_connection()
                except Exception as reload_err:
                    print(f"Reload connection error: {reload_err}")

                return {"message": "Database settings saved locally. Connection reload attempted.", "data": data, "fallback": True}
            except Exception as file_err:
                print(f"File fallback error: {file_err}")

        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@router.post("/drive-folders")
async def add_drive_folder(folder: DriveFolder):
    """Add a new Google Drive folder"""
    import uuid
    folder_data = {
        "id": folder.id or str(uuid.uuid4())[:8],
        "name": folder.name,
        "url": folder.url
    }
    
    await db.settings.update_one(
        {"type": "global"},
        {"$push": {"drive_folders": folder_data}},
        upsert=True
    )
    return {"message": "Folder added", "folder": folder_data}

@router.delete("/drive-folders/{folder_id}")
async def delete_drive_folder(folder_id: str):
    """Delete a Google Drive folder"""
    await db.settings.update_one(
        {"type": "global"},
        {"$pull": {"drive_folders": {"id": folder_id}}}
    )
    return {"message": "Folder deleted"}

@router.get("/drive-folders/files")
async def get_drive_files():
    """Get files public view"""
    content = await get_content_from_db()
    folders = content.get('drive_folders', [])
    return {
        "folders": folders,
        "message": "Open folder URLs to browse files manually."
    }

@router.post("/database/test")
async def test_database_connection(data: Dict[str, Any] = None):
    """Test MongoDB connection"""
    try:
        from app.db.mongo import test_connection
        uri = None
        if data and data.get('mongo_uri'):
            uri = data.get('mongo_uri')
        else:
            content = await get_content_from_db()
            uri = content.get('database', {}).get('mongo_uri', '')
        
        if not uri:
            return {"success": False, "message": "No MongoDB URI configured"}
        
        result = await test_connection(uri)
        return result
    except Exception as e:
        return {"success": False, "message": str(e)}
