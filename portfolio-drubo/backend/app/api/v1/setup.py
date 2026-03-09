from fastapi import APIRouter, HTTPException, Body
from pydantic import BaseModel, EmailStr
from motor.motor_asyncio import AsyncIOMotorClient
from app.core.security import hash_password
from datetime import datetime
import os

router = APIRouter()

class SetupRequest(BaseModel):
    mongo_uri: str
    admin_email: EmailStr
    admin_password: str

@router.post("/")
async def run_setup(payload: SetupRequest):
    # 1. Test Connection
    try:
        # Create a temporary client to test the connection
        client = AsyncIOMotorClient(payload.mongo_uri, serverSelectionTimeoutMS=5000)
        # Force a command to verify connectivity
        await client.admin.command('ping')
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to connect to MongoDB: {str(e)}")

    # 2. Database & User Creation
    try:
        # Get default database from URI or default to 'portfolio'
        db = client.get_default_database('portfolio')
        
        # Check if admin already exists to prevent overwrite/duplication if run multiple times
        existing = await db.users.find_one({'email': payload.admin_email})
        
        if not existing:
            admin_user = {
                'email': payload.admin_email,
                'password_hash': hash_password(payload.admin_password),
                'role': 'admin',
                'created_at': datetime.utcnow()
            }
            await db.users.insert_one(admin_user)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to initialize database: {str(e)}")
    finally:
        client.close()

    # 3. Write to .env
    try:
        env_content = f"MONGO_URI={payload.mongo_uri}\nJWT_SECRET={os.urandom(32).hex()}\n"
        
        # Write to .env file in the backend directory
        # Assuming current working dir is project root or backend is accessible
        env_path = os.path.join(os.getcwd(), '.env')
        if not os.path.exists(env_path):
             # Try going up one level if we are in app
             if os.path.exists(os.path.join('backend', '.env')) or os.path.exists('backend'):
                 env_path = os.path.join('backend', '.env')

        with open(env_path, "w") as f:
            f.write(env_content)
            
    except Exception as e:
        # Even if writing fails, we succeeded in DB part, but user might need to set env manually
        # returning warning
        return {"message": "Setup successful (User created), but failed to write .env. Please set MONGO_URI manually.", "warning": str(e)}

    return {"message": "Setup complete! Please restart the backend server."}
