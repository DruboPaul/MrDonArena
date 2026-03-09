import asyncio
from app.db.mongo import db
from app.core.security import hash_password

async def create_user():
    email = "pdrubo064@gmail.com"
    password = "25199818208012drubothedon#" # Default
    
    existing = await db.users.find_one({"email": email})
    if existing:
        print(f"User {email} already exists.")
        return

    print(f"Creating admin user: {email}")
    user = {
        "email": email,
        "password_hash": hash_password(password),
        "role": "admin"
    }
    await db.users.insert_one(user)
    print("User created successfully!")

if __name__ == "__main__":
    asyncio.run(create_user())
