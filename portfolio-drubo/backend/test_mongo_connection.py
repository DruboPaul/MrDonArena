
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os

# URI from .env
uri = "mongodb+srv://pauldruboraj064_db_user:ULiacCVpni0aqUvJ@cluster0.r7shnch.mongodb.net/?appName=Cluster0"

async def test():
    try:
        print(f"Connecting to: {uri}")
        client = AsyncIOMotorClient(uri, serverSelectionTimeoutMS=5000)
        # Ping
        await client.admin.command('ping')
        print("Successfully connected to MongoDB Atlas!")
        
        # Check for settings
        db = client['portfolio_db']
        settings = await db.settings.find_one({"type": "global"})
        if settings:
            print("Found global settings in DB:")
            print(f"Hero Title: {settings.get('hero', {}).get('title')}")
            print(f"About Bio: {settings.get('about', {}).get('bio')[:50]}...")
        else:
            print("Connected, but NO 'global' settings found in 'portfolio_db'.")
            
    except Exception as e:
        print(f"Connection failed: {e}")

if __name__ == "__main__":
    asyncio.run(test())
