import os
import json
import pymongo
import dns.resolver
from app.core.security import verify_password, hash_password

# --- CONFIG DNS ---
# Force use of Google DNS
dns.resolver.default_resolver = dns.resolver.Resolver(configure=False)
dns.resolver.default_resolver.nameservers = ['8.8.8.8']

# --- COPIED FROM app/db/mongo.py to be standalone ---
CONTENT_FILE = os.path.join(os.path.dirname(__file__), '..', 'content.json')

def get_mongo_uri():
    try:
        if os.path.exists(CONTENT_FILE):
            with open(CONTENT_FILE, 'r', encoding='utf-8') as f:
                content = json.load(f)
                uri = content.get('database', {}).get('mongo_uri', '')
                if uri and uri.strip():
                    return uri.strip()
    except Exception as e:
        print(f"Error reading content.json: {e}")
    return os.getenv('MONGO_URI', 'mongodb://localhost:27017')
# ----------------------------------------------------

TEST_EMAIL = "pdrubo064@gmail.com"
TEST_PASSWORD = "25199818208012drubothedon"

def debug_login():
    uri = get_mongo_uri()
    print(f"Connecting to: {uri} (Using pymongo + Google DNS)")
    
    try:
        # Pass directConnection=False just in case SRV lookup is weird
        client = pymongo.MongoClient(uri, serverSelectionTimeoutMS=10000)
        # Force connection verify
        client.admin.command('ping')
        print("✅ Connection successful.")
    except Exception as e:
        print(f"❌ Connection failed: {e}")
        return

    db = client['portfolio_db']
    
    print(f"Testing login for: {TEST_EMAIL}")
    
    # 1. Fetch user
    user = db.users.find_one({"email": TEST_EMAIL})
    
    if not user:
        print("❌ User not found in MongoDB 'users' collection.")
        # Create it?
        new_hash = hash_password(TEST_PASSWORD)
        print("Creating user with correct hash...")
        db.users.update_one(
            {"email": TEST_EMAIL},
            {"$set": {
                "email": TEST_EMAIL,
                "password_hash": new_hash,
                "role": "admin",
                "created_at": "debug_script"
            }},
            upsert=True
        )
        print("✅ User created.")
        return

    print(f"✅ User found: {user.get('email')}")
    
    # 2. Verify Password
    p_hash = user.get("password_hash")
    is_valid = verify_password(TEST_PASSWORD, p_hash)
    
    if is_valid:
        print("✅ Password verification SUCCESSFUL.")
    else:
        print("❌ Password verification FAILED.")
        new_hash = hash_password(TEST_PASSWORD)
        print("   Updating user with new valid hash...")
        db.users.update_one(
            {"email": TEST_EMAIL},
            {"$set": {"password_hash": new_hash}}
        )
        print("   ✅ User updated with new hash.")

if __name__ == "__main__":
    debug_login()
