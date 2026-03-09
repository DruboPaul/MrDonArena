# [TEST] refresh token rotation & revoke behavior (mocking token_store)
import pytest
from httpx import AsyncClient
from app.main import app
from unittest.mock import patch, AsyncMock

@pytest.mark.asyncio
async def test_refresh_rotation(monkeypatch):
    async with AsyncClient(app=app, base_url='http://test') as ac:
        # signup and login
        await ac.post('/v1/auth/signup', json={'email':'rot@example.com','password':'secret'})
        r = await ac.post('/v1/auth/login', json={'email':'rot@example.com','password':'secret'})
        assert r.status_code == 200
        token = r.json()['access_token']
        # simulate refresh cookie by getting cookie from response
        cookies = r.cookies
        # call refresh; expect new access token
        r2 = await ac.post('/v1/auth/refresh', cookies=cookies)
        assert r2.status_code == 200
        assert 'access_token' in r2.json()
        # logout should revoke
        r3 = await ac.post('/v1/auth/logout', cookies=r2.cookies)
        assert r3.status_code == 200
