import asyncio
import os
import json
from app.db.mongo import db

CONTENT_FILE = os.path.join(os.path.dirname(__file__), '..', 'content.json')

async def migrate_content():
    if not os.path.exists(CONTENT_FILE):
        print("No content.json found to migrate.")
        return

    try:
        with open(CONTENT_FILE, 'r', encoding='utf-8') as f:
            data = json.load(f)
            print("Loaded content.json")
    except Exception as e:
        print(f"Error reading content.json: {e}")
        return

    # Add "type" field to identify this document
    data['type'] = 'global'

    # Upsert into settings collection
    try:
        result = await db.settings.update_one(
            {"type": "global"},
            {"$set": data},
            upsert=True
        )
        print("Successfully migrated content to MongoDB!")
        print(f"Matched: {result.matched_count}, Modified: {result.modified_count}, Upserted: {result.upserted_id}")
    except Exception as e:
        print(f"Error writing to MongoDB: {e}")

if __name__ == "__main__":
    try:
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        loop.run_until_complete(migrate_content())
    except Exception as e:
        print(f"Error: {e}")
