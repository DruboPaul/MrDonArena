import os
from sqlmodel import SQLModel
from app.db.session import engine, init_db, seed_plans, seed_token_packages
from seed_tiers import seed_tiered_users

def reset_database():
    db_path = "career_tracker.db"
    if os.path.exists(db_path):
        os.remove(db_path)
        print(f"[Reset] Deleted existing database: {db_path}")

    print("[Init] Initializing database schema...")
    init_db()
    
    # Tiered users are seeded by calling seed_tiered_users() inside init_db or here
    # Our seed_tiers.py handles users. init_db handles plans and tokens.
    seed_tiered_users()
    
    print("Database reset and seeded successfully.")

if __name__ == "__main__":
    reset_database()
