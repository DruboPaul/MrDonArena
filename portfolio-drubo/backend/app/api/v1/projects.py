# [PART 03] Projects API (with admin CRUD)
# Works without MongoDB - returns empty list if DB unavailable
from fastapi import APIRouter, Query, HTTPException, Depends, Body
from typing import List, Optional
from datetime import datetime

router = APIRouter()

@router.get("/")
async def list_projects(page: int = 1, limit: int = 12, tags: Optional[str] = None, search: Optional[str] = None, featured: Optional[bool] = None):
    try:
        from app.db.mongo import db
        from bson import ObjectId
        
        query = {"published": True}
        if tags:
            query["tags"] = {"$in": tags.split(",")}
        if search:
            query["$text"] = {"$search": search}
        if featured:
            query["featured"] = True
        skip = (page-1)*limit
        cursor = db.projects.find(query).sort("created_at", -1).skip(skip).limit(limit)
        items = []
        async for doc in cursor:
            doc["_id"] = str(doc["_id"])
            items.append(doc)
        total = await db.projects.count_documents(query)
        return {"items": items, "total": total, "page": page, "limit": limit}
    except Exception as e:
        # Return empty list if database is unavailable
        print(f"DB unavailable for projects: {e}")
        return {"items": [], "total": 0, "page": page, "limit": limit, "error": "Database unavailable"}

@router.get("/{slug}")
async def get_project(slug: str):
    try:
        from app.db.mongo import db
        doc = await db.projects.find_one({"slug": slug, "published": True})
        if not doc:
            raise HTTPException(status_code=404, detail="Project not found")
        doc["_id"] = str(doc["_id"])
        return doc
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Database unavailable: {str(e)}")

# Admin: create project
@router.post("/")
async def create_project(payload: dict = Body(...)):
    try:
        from app.db.mongo import db
        from app.api.v1.auth import get_current_user
        from bson import ObjectId
        
        payload['created_at'] = datetime.utcnow()
        res = await db.projects.insert_one(payload)
        payload['_id'] = str(res.inserted_id)
        return payload
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Database unavailable: {str(e)}")

@router.put("/{project_id}")
async def update_project(project_id: str, payload: dict = Body(...)):
    try:
        from app.db.mongo import db
        from bson import ObjectId
        
        await db.projects.update_one({'_id': ObjectId(project_id)}, {'$set': payload})
        doc = await db.projects.find_one({'_id': ObjectId(project_id)})
        doc['_id'] = str(doc['_id'])
        return doc
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Database unavailable: {str(e)}")

@router.delete("/{project_id}")
async def delete_project(project_id: str):
    try:
        from app.db.mongo import db
        from bson import ObjectId
        
        await db.projects.delete_one({'_id': ObjectId(project_id)})
        return {'deleted': True}
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Database unavailable: {str(e)}")
