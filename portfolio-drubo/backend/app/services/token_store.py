# [PART TS01] Token store: manage refresh token jtis and revocation
from app.db.mongo import db
from datetime import datetime, timedelta

async def store_refresh(jti: str, user_id: str, expires_at):
    doc = {'jti': jti, 'user_id': user_id, 'expires_at': expires_at, 'revoked': False, 'created_at': datetime.utcnow()}
    await db.refresh_tokens.insert_one(doc)

async def revoke_refresh(jti: str):
    await db.refresh_tokens.update_one({'jti': jti}, {'$set': {'revoked': True, 'revoked_at': datetime.utcnow()}})

async def is_revoked(jti: str):
    doc = await db.refresh_tokens.find_one({'jti': jti})
    if not doc:
        return True  # unknown tokens treated as revoked
    return doc.get('revoked', False)
