import asyncio
import os
import json
from app.core.security import verify_password, hash_password

# This script generates a valid BCrypt hash for the default password
TEST_PASSWORD = "25199818208012drubothedon"

def generate_valid_hash():
    print(f"Generating hash for: {TEST_PASSWORD}")
    new_hash = hash_password(TEST_PASSWORD)
    print(f"Valid Hash: {new_hash}")
    
    # Verify it immediately
    is_valid = verify_password(TEST_PASSWORD, new_hash)
    print(f"Immediate verification: {is_valid}")

if __name__ == "__main__":
    generate_valid_hash()
