import os
import json
from passlib.hash import pbkdf2_sha256

# Mocking the variables from admin_auth.py EXACTLY
SECRETS_FILE = os.path.join(os.path.dirname(__file__), '..', '..', 'admin_secrets.json')
DEFAULT_EMAIL = "pdrubo064@gmail.com"
DEFAULT_PASSWORD_HASH = "$pbkdf2-sha256$29000$t094M4iXF4E44wX9WcK.qg$IkPnYN9vRejwnMPe1uYRX0lt5kiAv9tKQ" 

TEST_EMAIL = "pdrubo064@gmail.com"
TEST_PASSWORD = "25199818208012drubothedon"

def get_file_secrets():
    print(f"Checking for secrets at: {os.path.abspath(SECRETS_FILE)}")
    if os.path.exists(SECRETS_FILE):
        try:
            with open(SECRETS_FILE, 'r', encoding='utf-8') as f:
                data = json.load(f)
                print(f"Loaded from file: {data}")
                return data
        except Exception as e:
            print(f"Error reading file: {e}")
    else:
        print("File not found. Using defaults.")
    return {"email": DEFAULT_EMAIL, "password_hash": DEFAULT_PASSWORD_HASH}

def debug_fallback():
    print("--- Debugging Fallback Login (Round 3) ---")
    secrets = get_file_secrets()
    
    stored_email = secrets.get('email')
    stored_hash = secrets.get('password_hash')
    
    print(f"Stored Email: {stored_email}")
    print(f"Stored Hash: {stored_hash}")
    
    # 1. Check Email
    if TEST_EMAIL == stored_email:
        print("✅ Email Matches.")
    else:
        print(f"❌ Email Mismatch: Expected {TEST_EMAIL}, Got {stored_email}")
        return

    # 2. Check Password
    print(f"Verifying password: {TEST_PASSWORD}")
    try:
        if stored_hash.startswith("$pbkdf2"):
            is_valid = pbkdf2_sha256.verify(TEST_PASSWORD, stored_hash)
        else:
            print("Warning: Hash format is not PBKDF2. Might fail if using verify_password wrapper.")
            # Verify verify_password behavior without importing app
            is_valid = False
            
        print(f"Verification Result: {is_valid}")
        
    except Exception as e:
        print(f"❌ Error during verification: {e}")

if __name__ == "__main__":
    debug_fallback()
