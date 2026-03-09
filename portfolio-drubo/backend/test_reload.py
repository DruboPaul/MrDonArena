import asyncio
import os
import json
from app.db.mongo import reload_connection, get_mongo_uri

async def test_reload():
    print(f"Initial URI: {get_mongo_uri()}")
    # Simulate content.json change
    CONTENT_FILE = os.path.join(os.path.dirname(__file__), 'content.json')
    dummy_data = {
        "database": {
            "mongo_uri": "mongodb://localhost:27017/test_reload"
        }
    }
    with open(CONTENT_FILE, 'w', encoding='utf-8') as f:
        json.dump(dummy_data, f)
    
    print("Updated content.json")
    
    # Reload
    reloaded = reload_connection()
    print(f"Reload triggered: {reloaded}")
    print(f"New URI: {get_mongo_uri()}")

if __name__ == "__main__":
    asyncio.run(test_reload())
