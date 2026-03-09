"""
Migration script: Add ApplicationProfessor table and sort_order to Application.
Run: python add_app_professors.py
"""
import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "career_tracker.db")

def migrate():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    # 1. Create applicationprofessor table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS applicationprofessor (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            application_id INTEGER NOT NULL,
            name TEXT NOT NULL,
            email TEXT,
            linkedin_url TEXT,
            research_interest TEXT,
            note TEXT,
            sort_order INTEGER DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (application_id) REFERENCES application(id) ON DELETE CASCADE
        )
    """)
    print("✅ Created 'applicationprofessor' table (if not exists)")

    # 2. Add sort_order column to application table (if not exists)
    try:
        cursor.execute("ALTER TABLE application ADD COLUMN sort_order INTEGER DEFAULT 0")
        print("✅ Added 'sort_order' column to 'application' table")
    except sqlite3.OperationalError as e:
        if "duplicate column name" in str(e).lower():
            print("ℹ️  'sort_order' column already exists in 'application' table")
        else:
            raise

    # 3. Set initial sort_order values based on current IDs
    cursor.execute("""
        UPDATE application SET sort_order = id WHERE sort_order IS NULL OR sort_order = 0
    """)
    print("✅ Set initial sort_order values")

    conn.commit()
    conn.close()
    print("\n🎉 Migration complete!")


if __name__ == "__main__":
    migrate()
