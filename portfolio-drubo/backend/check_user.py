import asyncio
from app.db.mongo import db

async def check_user():
    print("Checking for user 'pdrubo064@gmail.com'...")
    user = await db.users.find_one({"email": "pdrubo064@gmail.com"})
    if user:
        print(f"User FOUND: {user['_id']}")
    else:
        print("User NOT FOUND in database.")

if __name__ == "__main__":
    asyncio.run(check_user())
