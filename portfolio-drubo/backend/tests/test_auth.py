# [TEST] backend auth tests (skeleton) - run with pytest
import pytest
from httpx import AsyncClient
from app.main import app

@pytest.mark.asyncio
async def test_signup_and_login():
    async with AsyncClient(app=app, base_url='http://test') as ac:
        r = await ac.post('/v1/auth/signup', json={'email':'test@example.com','password':'secret'})
        assert r.status_code in (200,201)
        r2 = await ac.post('/v1/auth/login', json={'email':'test@example.com','password':'secret'})
        assert r2.status_code == 200
        assert 'access_token' in r2.json()
