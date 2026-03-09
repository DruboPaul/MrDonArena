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
            uni_new_columns = {
                "user_id": "INTEGER REFERENCES \"user\"(id)",
                "category": "TEXT DEFAULT 'PhD'",
                "program": "TEXT",
                "priority": "TEXT DEFAULT 'Medium'",
                "application_type": "TEXT DEFAULT 'Central'",
                "funding_amount": "TEXT",
                "application_link": "TEXT",
                "source_link": "TEXT",
                "email_deadline": "TEXT",
                "sop_draft": "TEXT",
                "cover_letter_draft": "TEXT",
                "lor_draft": "TEXT",
                "reminders_enabled": "BOOLEAN DEFAULT 1",
                "reminder_days": "TEXT DEFAULT '7,3,1'"
            }
            for col_name, col_type in uni_new_columns.items():
                if col_name not in columns:
                    print(f"🛠 Adding {col_name} to 'university' table...")
                    try:
                        conn.execute(text(f"ALTER TABLE university ADD COLUMN {col_name} {col_type}"))
                        conn.commit()
                    except Exception as e:
                        print(f"⚠️ Error adding {col_name} to university: {e}")
            print("✅ 'university' table check complete.")
        else:
            print("ℹ️ 'university' table does not exist yet. init_db() will create it.")

        # Check Job Table
        if "job" in inspector.get_table_names():
            columns = [col["name"] for col in inspector.get_columns("job")]
            job_new_columns = {
                "user_id": "INTEGER REFERENCES \"user\"(id)",
                "source_link": "TEXT",
                "apply_date": "DATE",
                "interview_date": "DATE",
                "url": "TEXT",
                "application_link": "TEXT",
                "company_linkedin": "TEXT",
                "requirements": "TEXT",
                "cv_link": "TEXT",
                "cover_letter_draft": "TEXT",
                "email_draft": "TEXT",
                "referral_draft": "TEXT",
                "sop_draft": "TEXT",
                "custom_data": "JSON",
                "reminders_enabled": "BOOLEAN DEFAULT 1",
                "reminder_days": "TEXT",
                "hr_contact_id": "INTEGER REFERENCES \"hr_contact\"(id)",
                "created_at": "DATETIME",
                "updated_at": "DATETIME"
            }
            for col_name, col_type in job_new_columns.items():
                if col_name not in columns:
                    print(f"🛠 Adding {col_name} to 'job' table...")
                    try:
                        conn.execute(text(f"ALTER TABLE job ADD COLUMN {col_name} {col_type}"))
                        conn.commit()
                    except Exception as e:
                        print(f"⚠️ Error adding {col_name} to job: {e}")
            print("✅ 'job' table check complete.")
        else:
            print("ℹ️ 'job' table does not exist yet. init_db() will create it.")

        # Check SpecialReminder Table
        if "specialreminder" in inspector.get_table_names():
            columns = [col["name"] for col in inspector.get_columns("specialreminder")]
            sr_new_columns = {
                "remind_time": "TEXT",
                "note": "TEXT",
                "custom_message": "TEXT",
                "is_sent": "BOOLEAN DEFAULT 0",
                "created_at": "DATETIME"
            }
            for col_name, col_type in sr_new_columns.items():
                if col_name not in columns:
                    print(f"🛠 Adding {col_name} to 'specialreminder' table...")
                    try:
                        conn.execute(text(f"ALTER TABLE specialreminder ADD COLUMN {col_name} {col_type}"))
                        conn.commit()
                    except Exception as e:
                        print(f"⚠️ Error adding {col_name} to specialreminder: {e}")
            print("✅ 'specialreminder' table check complete.")

        # Check User Table
        if "user" in inspector.get_table_names():
            columns = [col["name"] for col in inspector.get_columns("user")]
            new_columns = {
                "telegram_bot_token": "TEXT",
                "alert_interval": "TEXT",
                "last_alert_sent": "DATETIME",
                "email_notifications": "BOOLEAN DEFAULT 1",
                "whatsapp_notifications": "BOOLEAN DEFAULT 0",
                "telegram_notifications": "BOOLEAN DEFAULT 0",
                "whatsapp_phone": "TEXT",
                "reminder_days": "TEXT",
                "alert_preferences": "JSON",
                "alert_categories": "JSON"
            }
            for col_name, col_type in new_columns.items():
                if col_name not in columns:
                    print(f"🛠 Adding {col_name} to 'user' table...")
                    try:
                        conn.execute(text(f"ALTER TABLE user ADD COLUMN {col_name} {col_type}"))
                        conn.commit()
                    except Exception as e:
                        print(f"⚠️ Error adding {col_name} to user: {e}")
            print("✅ 'user' table check complete.")

    # 2. Run SQLModel init_db to create new tables and seed data
    print("🔄 Running SQLModel init_db()...")
    init_db()
    print("✅ Migration Complete!")

if __name__ == "__main__":
    migrate()
