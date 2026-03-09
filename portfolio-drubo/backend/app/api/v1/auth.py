# [PART 04] Auth API with access & refresh tokens, rotation, revoke list, HttpOnly cookie, and role guards
from fastapi import APIRouter, HTTPException, Depends, Header, Response, Cookie
from pydantic import BaseModel, EmailStr
from app.db.mongo import db
from app.core.security import hash_password, verify_password, create_access_token, create_refresh_token, decode_token
from app.services.token_store import store_refresh, revoke_refresh, is_revoked
from bson import ObjectId
from datetime import datetime, timedelta
from typing import Optional

router = APIRouter()

class SignupIn(BaseModel):
    email: EmailStr
    password: str

class LoginIn(BaseModel):
    email: EmailStr
    password: str

@router.post('/signup')
async def signup(payload: SignupIn):
    existing = await db.users.find_one({'email': payload.email})
    if existing:
        raise HTTPException(status_code=400, detail='User already exists')
    user = {'email': payload.email, 'password_hash': hash_password(payload.password), 'role': 'admin', 'created_at': datetime.utcnow()}
    res = await db.users.insert_one(user)
    return {'message': 'user created', 'id': str(res.inserted_id)}

@router.post('/login')
async def login(payload: LoginIn, response: Response):
    user = await db.users.find_one({'email': payload.email})
    if not user or not verify_password(payload.password, user.get('password_hash','')):
        raise HTTPException(status_code=401, detail='Invalid credentials')
    access = create_access_token({'sub': str(user['_id']), 'email': user['email'], 'role': user.get('role','user')}, expires_minutes=15)
    refresh_token, jti = create_refresh_token({'sub': str(user['_id'])}, expires_days=30)
    # store refresh jti
    await store_refresh(jti, str(user['_id']), None)
    # Set refresh token in HttpOnly secure cookie (secure=True in prod)
    response.set_cookie(key='refresh_token', value=refresh_token, httponly=True, secure=False, samesite='lax', path='/v1/auth/refresh')
    return {'access_token': access, 'token_type': 'bearer'}

@router.post('/refresh')
async def refresh(response: Response, refresh_token: Optional[str] = Cookie(None)):
    if not refresh_token:
        raise HTTPException(status_code=401, detail='Refresh token missing')
    payload = decode_token(refresh_token)
    if not payload or payload.get('type') != 'refresh':
        raise HTTPException(status_code=401, detail='Invalid refresh token')
    jti = payload.get('jti')
    # check revoked
    if await is_revoked(jti):
        raise HTTPException(status_code=401, detail='Refresh token revoked')
    user = await db.users.find_one({'_id': ObjectId(payload.get('sub'))})
    if not user:
        raise HTTPException(status_code=401, detail='User no longer exists')
    # rotate: revoke old jti, issue new refresh token and store its jti
    await revoke_refresh(jti)
    new_refresh, new_jti = create_refresh_token({'sub': str(user['_id'])}, expires_days=30)
    await store_refresh(new_jti, str(user['_id']), None)
    access = create_access_token({'sub': str(user['_id']), 'email': user['email'], 'role': user.get('role','user')}, expires_minutes=15)
    response.set_cookie(key='refresh_token', value=new_refresh, httponly=True, secure=False, samesite='lax', path='/v1/auth/refresh')
    return {'access_token': access, 'token_type': 'bearer'}

@router.post('/logout')
async def logout(response: Response, refresh_token: Optional[str] = Cookie(None)):
    if refresh_token:
        payload = decode_token(refresh_token)
        if payload and payload.get('type') == 'refresh':
            jti = payload.get('jti')
            await revoke_refresh(jti)
    # clear cookie
    response.delete_cookie('refresh_token', path='/v1/auth/refresh')
    return {'message':'logged out'}

async def get_current_user(authorization: str = Header(None)):
    if not authorization:
        raise HTTPException(status_code=401, detail='Authorization header missing')
    scheme, _, token = authorization.partition(' ')
    payload = decode_token(token)
    if not payload or payload.get('type')!='access':
        raise HTTPException(status_code=401, detail='Invalid token')
    # return payload with role for role-based guards
    return payload

async def require_admin(user=Depends(get_current_user)):
    if not user or user.get('role') != 'admin':
        raise HTTPException(status_code=403, detail='Admin privileges required')
    return user

class ForgotPasswordIn(BaseModel):
    email: EmailStr

class ResetPasswordIn(BaseModel):
    token: str
    new_password: str

@router.post('/forgot-password')
async def forgot_password(payload: ForgotPasswordIn):
    """Request password reset - sends email with reset token"""
    import uuid
    from app.services.email import send_reset_email
    
    user = await db.users.find_one({'email': payload.email})
    if not user:
        # Don't reveal if email exists or not (security best practice)
        return {'message': 'If the email exists, a password reset link has been sent'}
    
    # Generate unique reset token
    reset_token = str(uuid.uuid4())
    
    # Store reset token with expiry (1 hour from now)
    reset_data = {
        'user_id': str(user['_id']),
        'token': reset_token,
        'created_at': datetime.utcnow(),
        'expires_at': datetime.utcnow() + timedelta(hours=1),
        'used': False
    }
    await db.password_resets.insert_one(reset_data)
    
    # Send reset email
    try:
        await send_reset_email(payload.email, reset_token)
    except Exception as e:
        print(f"Email send error: {e}")
        # Still return success to not reveal if email exists
    
    return {'message': 'If the email exists, a password reset link has been sent'}

@router.post('/reset-password')
async def reset_password(payload: ResetPasswordIn):
    """Reset password using valid token"""
    # Find reset token
    reset = await db.password_resets.find_one({
        'token': payload.token,
        'used': False,
        'expires_at': {'$gt': datetime.utcnow()}
    })
    
    if not reset:
        raise HTTPException(status_code=400, detail='Invalid or expired reset token')
    
    # Update user password
    user = await db.users.find_one({'_id': ObjectId(reset['user_id'])})
    if not user:
        raise HTTPException(status_code=400, detail='User not found')
    
    # Hash new password and update
    new_password_hash = hash_password(payload.new_password)
    await db.users.update_one(
        {'_id': ObjectId(reset['user_id'])},
        {'$set': {'password_hash': new_password_hash}}
    )
    
    # Mark token as used
    await db.password_resets.update_one(
        {'_id': reset['_id']},
        {'$set': {'used': True}}
    )
    
    return {'message': 'Password reset successfully'}

