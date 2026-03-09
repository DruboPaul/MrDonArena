from sqlalchemy import inspect, text
from app.db.session import engine, init_db

def migrate():
    print("🔄 Starting Database Migration...")
    
    # 1. Inspect and add missing columns using SQLAlchemy (Engine-neutral)
    with engine.connect() as conn:
        inspector = inspect(engine)
        
        # Check University Table
        if "university" in inspector.get_table_names():
            columns = [col["name"] for col in inspector.get_columns("university")]
            if 'user_id' not in columns:
                print("🛠 Adding user_id to 'university' table...")
                try:
                    conn.execute(text("ALTER TABLE university ADD COLUMN user_id INTEGER REFERENCES \"user\"(id)"))
                    conn.commit()
                except Exception as e:
                    print(f"⚠️ Error adding column to university: {e}")
            else:
                print("✅ 'university' table already has user_id.")
        else:
            print("ℹ️ 'university' table does not exist yet. init_db() will create it.")

        # Check Job Table
        if "job" in inspector.get_table_names():
            columns = [col["name"] for col in inspector.get_columns("job")]
            if 'user_id' not in columns:
                print("🛠 Adding user_id to 'job' table...")
                try:
                    conn.execute(text("ALTER TABLE job ADD COLUMN user_id INTEGER REFERENCES \"user\"(id)"))
                    conn.commit()
                except Exception as e:
                    print(f"⚠️ Error adding column to job: {e}")
            else:
                print("✅ 'job' table already has user_id.")
        else:
            print("ℹ️ 'job' table does not exist yet. init_db() will create it.")

        # Check Application Table
        if "application" in inspector.get_table_names():
            columns = [col["name"] for col in inspector.get_columns("application")]
            if 'application_type' not in columns:
                print("🛠 Adding application_type to 'application' table...")
                try:
                    conn.execute(text("ALTER TABLE application ADD COLUMN application_type VARCHAR DEFAULT 'Central'"))
                    conn.commit()
                except Exception as e:
                    print(f"⚠️ Error adding application_type to application: {e}")
            
            if 'supervisor_id' not in columns:
                print("🛠 Adding supervisor_id to 'application' table...")
                try:
                    conn.execute(text("ALTER TABLE application ADD COLUMN supervisor_id INTEGER REFERENCES \"supervisor\"(id) ON DELETE SET NULL"))
                    conn.commit()
                except Exception as e:
                    print(f"⚠️ Error adding supervisor_id to application: {e}")
            
            if 'country' not in columns:
                print("🛠 Adding country to 'application' table...")
                try:
                    conn.execute(text("ALTER TABLE application ADD COLUMN country VARCHAR"))
                    conn.commit()
                except Exception as e:
                    print(f"⚠️ Error adding country to application: {e}")

            if 'phd_topic' not in columns:
                print("🛠 Adding phd_topic to 'application' table...")
                try:
                    conn.execute(text("ALTER TABLE application ADD COLUMN phd_topic TEXT"))
                    conn.commit()
                except Exception as e:
                    print(f"⚠️ Error adding phd_topic to application: {e}")

            if 'email_deadline' not in columns:
                print("🛠 Adding email_deadline to 'application' table...")
                try:
                    conn.execute(text("ALTER TABLE application ADD COLUMN email_deadline VARCHAR"))
                    conn.commit()
                except Exception as e:
                    print(f"⚠️ Error adding email_deadline to application: {e}")
        
        # Check Supervisor Table
        if "supervisor" in inspector.get_table_names():
            columns = [col["name"] for col in inspector.get_columns("supervisor")]
            if 'research_interests' not in columns:
                print("🛠 Adding research_interests to 'supervisor' table...")
                try:
                    conn.execute(text("ALTER TABLE supervisor ADD COLUMN research_interests TEXT"))
                    conn.commit()
                except Exception as e:
                    print(f"⚠️ Error adding research_interests to supervisor: {e}")
            
            if 'lab_website' not in columns:
                print("🛠 Adding lab_website to 'supervisor' table...")
                try:
                    conn.execute(text("ALTER TABLE supervisor ADD COLUMN lab_website VARCHAR"))
                    conn.commit()
                except Exception as e:
                    print(f"⚠️ Error adding lab_website to supervisor: {e}")

    # 2. Run SQLModel init_db to create new tables and seed data
    print("🔄 Running SQLModel init_db()...")
    init_db()
    print("✅ Migration Complete!")

if __name__ == "__main__":
    migrate()
