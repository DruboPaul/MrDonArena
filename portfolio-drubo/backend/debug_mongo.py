import asyncio
import os
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient

# Load .env file
load_dotenv('.env')

async def test_mongo():
    uri = os.getenv('MONGO_URI')
    print(f"Testing URI: {uri}")
    try:
        client = AsyncIOMotorClient(uri, serverSelectionTimeoutMS=5000)
        print("Client created. Pinging...")
        await client.admin.command('ping')
        print("Ping successful!")
    except Exception as e:
        print(f"Connection failed: {e}")

if __name__ == "__main__":
    loop = asyncio.get_event_loop()
    loop.run_until_complete(test_mongo())
