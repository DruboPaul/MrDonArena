# [PART 22] Uploads API - returns presigned URLs for direct S3/MinIO upload
from fastapi import APIRouter, HTTPException, Depends
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from app.services.s3client import get_presigned_put
from app.api.v1.auth import get_current_user

router = APIRouter()

class UploadRequest(BaseModel):
    filename: str
    content_type: str = 'application/octet-stream'

@router.post('/presign')
async def presign(req: UploadRequest, user=Depends(get_current_user)):
    url, public = get_presigned_put(req.filename, req.content_type)
@router.get('/proxy-image')
async def proxy_image(url: str):
    import httpx
    from fastapi.responses import StreamingResponse
    
    # Simple validation
    if not url.startswith('http'):
        raise HTTPException(400, "Invalid URL")
        
    async def iterfile():
        async with httpx.AsyncClient() as client:
            async with client.stream("GET", url, follow_redirects=True) as resp:
                if resp.status_code != 200:
                    raise HTTPException(400, "Failed to fetch image")
                async for chunk in resp.aiter_bytes():
                    yield chunk
                    
    return StreamingResponse(iterfile(), media_type="image/jpeg")
