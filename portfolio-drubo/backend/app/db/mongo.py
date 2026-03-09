# [PART 05] MongoDB connection (async using motor)
# - Supports dynamic URI changes from admin panel
import os
import json
from motor.motor_asyncio import AsyncIOMotorClient

# Path to content.json for dynamic URI
CONTENT_FILE = os.path.join(os.path.dirname(__file__), '..', 'content.json')

def get_mongo_uri():
    """Get MongoDB URI from content.json or environment variable"""
    # First try content.json (set from admin panel)
    try:
        if os.path.exists(CONTENT_FILE):
            with open(CONTENT_FILE, 'r', encoding='utf-8') as f:
                content = json.load(f)
                uri = content.get('database', {}).get('mongo_uri', '')
                if uri and uri.strip():
                    return uri.strip()
    except Exception as e:
        print(f"Error reading content.json for MongoDB URI: {e}")
    
    # Fallback to environment variable
    return os.getenv('MONGO_URI', 'mongodb://localhost:27017')

# Initial connection
_current_uri = get_mongo_uri()
client = AsyncIOMotorClient(_current_uri)
db = client['portfolio_db']

def reload_connection():
    """Reload MongoDB connection with new URI from content.json"""
    global client, db, _current_uri
    new_uri = get_mongo_uri()
    if new_uri != _current_uri:
        print(f"Reloading MongoDB connection...")
        try:
            client.close()
        except:
            pass
        _current_uri = new_uri
        client = AsyncIOMotorClient(_current_uri)
        db = client['portfolio_db']
        return True
    return False

async def test_connection(uri: str = None):
    """Test a MongoDB connection"""
    test_uri = uri or get_mongo_uri()
    try:
        test_client = AsyncIOMotorClient(test_uri, serverSelectionTimeoutMS=5000)
        # Try to list databases to verify connection
        await test_client.admin.command('ping')
        test_client.close()
        return {"success": True, "message": "Connection successful!"}
    except Exception as e:
        return {"success": False, "message": str(e)}

# [PART 05.1] Create indexes if needed (run once in startup or manually)
async def ensure_indexes():
    try:
        await db.projects.create_index([('slug', 1)], unique=True)
        await db.projects.create_index([('published', 1)])
    except Exception as e:
        print(f"Could not create indexes: {e}")
