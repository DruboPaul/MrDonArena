# Admin Authentication (Database-Backed with File Fallback)
import os
import json
from fastapi import APIRouter, HTTPException, Response, Body, Depends
from pydantic import BaseModel, EmailStr
from app.core.security import create_access_token, create_refresh_token, verify_password, hash_password
from app.db.mongo import db
from passlib.hash import pbkdf2_sha256

router = APIRouter()

# Helper to inject admin user dependency
from app.api.v1.auth import get_current_user

async def get_current_admin_user(current_user: dict = Depends(get_current_user)):
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    return current_user

# --- FALLBACK LOGIC ---
SECRETS_FILE = os.path.join(os.path.dirname(__file__), '..', '..', 'admin_secrets.json')
DEFAULT_EMAIL = "pdrubo064@gmail.com"
# Corrected Hash using pbkdf2_sha256 due to bcrypt length issues in this env
DEFAULT_PASSWORD_HASH = "$pbkdf2-sha256$29000$wNibk5JSSgmhdI4RonRurQ$2JGTJtCJuY4Xgyu41k7qS7C.tJ38XCOld7pJKU6dY48"

def get_file_secrets():
    if os.path.exists(SECRETS_FILE):
        try:
            with open(SECRETS_FILE, 'r', encoding='utf-8') as f:
                return json.load(f)
        except: pass
    return {"email": DEFAULT_EMAIL, "password_hash": DEFAULT_PASSWORD_HASH}

class AdminLoginIn(BaseModel):
    email: EmailStr
    password: str

class PasswordUpdateIn(BaseModel):
    current_password: str
    new_password: str

@router.post('/login')
async def admin_login(payload: AdminLoginIn, response: Response):
    """Admin login checking MongoDB users collection (with file fallback)"""
    
    user = None
    
    try:
        # 1. Try Fetch user from DB
        db_user = await db.users.find_one({"email": payload.email, "role": "admin"})
        
        # 2. If found in DB, verify password immediately
        if db_user and "password_hash" in db_user:
            if verify_password(payload.password, db_user["password_hash"]):
                user = db_user
    except Exception as e:
        print(f"DB Error (using fallback): {e}")

    # 3. Fallback to file if user not found in DB OR DB password failed
    if not user:
        secrets = get_file_secrets()
        
        if payload.email == secrets.get("email"):
            stored_hash = secrets.get("password_hash")
            is_valid = False
            
            if stored_hash.startswith("$pbkdf2"):
                is_valid = pbkdf2_sha256.verify(payload.password, stored_hash)
            else:
                is_valid = verify_password(payload.password, stored_hash)
                
            if is_valid:
                user = {"_id": "admin_fallback", "email": payload.email, "role": "admin"}

    if not user:
        raise HTTPException(status_code=401, detail='Invalid credentials')
    
    # Create tokens
    access = create_access_token({
        'sub': str(user["_id"]) if user.get("_id") != "admin_fallback" else "admin",
        'email': user["email"],
        'role': 'admin'
    }, expires_minutes=60)
    
    refresh_token, jti = create_refresh_token({'sub': 'admin'}, expires_days=30)
    
    # Set cookie
    response.set_cookie(
        key='refresh_token',
        value=refresh_token,
        httponly=True,
        secure=False,
        samesite='lax',
        path='/v1/admin/refresh'
    )
    
    return {
        'access_token': access,
        'token_type': 'bearer',
        'message': 'Login successful'
    }

@router.put('/password')
async def update_password(payload: PasswordUpdateIn, current_user: dict = Depends(get_current_admin_user)):
    """Update admin password in MongoDB"""
    
    try:
        # Fetch latest user data to get current hash
        user = await db.users.find_one({"email": current_user["email"]})
        
        # If using fallback, we can't update DB easily without connection
        if not user:
             raise HTTPException(status_code=503, detail="Database unavailable. Cannot update password.")

        # Verify current password (try DB hash first, then fallback hash)
        is_valid = False
        if verify_password(payload.current_password, user["password_hash"]):
            is_valid = True
        else:
            # Check fallback hash as a secondary option for transition
            secrets = get_file_secrets()
            if current_user["email"] == secrets.get("email"):
                stored_hash = secrets.get("password_hash")
                if stored_hash.startswith("$pbkdf2"):
                    is_valid = pbkdf2_sha256.verify(payload.current_password, stored_hash)
                else:
                    is_valid = verify_password(payload.current_password, stored_hash)
        
        if not is_valid:
            raise HTTPException(status_code=400, detail="Current password is incorrect")
            
        # Hash new password
        new_hash = hash_password(payload.new_password)
        
        # Update DB
        await db.users.update_one(
            {"email": current_user["email"]},
            {"$set": {"password_hash": new_hash}}
        )
        
        return {"message": "Password updated successfully"}
    except HTTPException:
        raise
    except Exception as e:
        print(f"Update failed: {e}")
        raise HTTPException(status_code=503, detail=f"Database write failed: {str(e)}")


@router.post('/verify')
async def verify_admin(current_user: dict = Depends(get_current_admin_user)):
    return {
        'email': current_user["email"],
        'status': 'configured',
        'storage': 'mongodb_with_fallback'
    }
