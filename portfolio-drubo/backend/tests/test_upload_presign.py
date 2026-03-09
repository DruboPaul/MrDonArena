# [TEST] Upload presign endpoint mocked
import pytest
from httpx import AsyncClient
from app.main import app
from unittest.mock import patch, AsyncMock

@pytest.mark.asyncio
async def test_presign_endpoint(monkeypatch):
    async with AsyncClient(app=app, base_url='http://test') as ac:
        # create user and login
        await ac.post('/v1/auth/signup', json={'email':'upload@example.com','password':'secret'})
        r = await ac.post('/v1/auth/login', json={'email':'upload@example.com','password':'secret'})
        cookies = r.cookies
        # monkeypatch get_presigned_put to return dummy url
        import app.services.s3client as s3c
        monkeypatch.setattr(s3c, 'get_presigned_put', lambda filename, content_type='application/octet-stream': ('http://example.com/upload', 'http://cdn.example.com/'+filename))
        # call presign with cookie auth via refresh token cookie (login sets cookie)
        res = await ac.post('/v1/uploads/presign', json={'filename':'test.png','content_type':'image/png'}, cookies=cookies, headers={'authorization': 'Bearer '+r.json()['access_token']})
        assert res.status_code == 200
        data = res.json()
        assert 'upload_url' in data and 'public_url' in data
