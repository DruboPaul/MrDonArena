from passlib.hash import pbkdf2_sha256

TEST_PASSWORD = "25199818208012drubothedon"

def get_simple_hash():
    # Generate hash directly with pbkdf2_sha256
    h = pbkdf2_sha256.hash(TEST_PASSWORD)
    
    # Save to file to ensure no truncation or formatting issues
    with open('valid_hash.txt', 'w') as f:
        f.write(h)
    
    print(f"Hash saved to valid_hash.txt")

if __name__ == "__main__":
    get_simple_hash()
