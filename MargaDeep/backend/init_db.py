from app.db.session import init_db
import sys
import os

# Add the current directory to sys.path so app can be imported
sys.path.append(os.getcwd())

if __name__ == "__main__":
    print("Initializing database...")
    init_db()
    print("Database initialized successfully.")
