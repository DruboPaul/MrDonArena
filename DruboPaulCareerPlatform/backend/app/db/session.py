from sqlmodel import create_engine, SQLModel, Session, select
from app.core.config import settings
from app.core.security import get_password_hash, verify_password
# Import models here to ensure they are registered with SQLModel.metadata
from app.models.models import Application, User, AdminSettings
from app.models.job import Job
from app.models.academic import University, Professor
from app.models.note import Note
from app.models.track import Track
from app.models.models import SpecialReminder, NotificationLog
from app.models.phd_system import PhDResource, PhDOffer
from app.models.document_checklist import DocumentItem
from app.models.supervisor import Supervisor
from app.models.application_professor import ApplicationProfessor
from app.models.opportunity import Opportunity, OpportunityRequiredDocument, OpportunitySave
from app.models.saved_links import SavedLink
from app.models.global_documents import GlobalDocument

# Engine setup — works with both SQLite (dev) and PostgreSQL (prod)
connect_args = {}
if settings.DATABASE_URL.startswith("sqlite"):
    connect_args = {"check_same_thread": False}

engine = create_engine(
    settings.SQLALCHEMY_DATABASE_URI,
    echo=False,
    connect_args=connect_args,
    pool_pre_ping=True,
)

def seed_admin_user():
    """
    Ensure the single admin user exists on startup with the correct credentials.
    Handles migration from old to new admin email and ensures password sync.
    """
    CANONICAL_PASSWORD = "drubothedon@18208012@"
    NEW_EMAIL = "drubo.paul.research@gmail.com"
    OLD_EMAIL = "pdrubo064@gmail.com"
    
    with Session(engine) as session:
        # 1. Try to find user by existing NEW_EMAIL
        existing = session.exec(
            select(User).where(User.email == NEW_EMAIL)
        ).first()
        
        # 2. If not found, check if OLD_EMAIL exists and migrate it
        if not existing:
            old_user = session.exec(
                select(User).where(User.email == OLD_EMAIL)
            ).first()
            if old_user:
                print(f"[Admin] Migrating user from {OLD_EMAIL} to {NEW_EMAIL}")
                old_user.email = NEW_EMAIL
                session.add(old_user)
                session.commit()
                existing = old_user
        
        # 3. Create if absolutely no user found
        if not existing:
            admin = User(
                email=NEW_EMAIL,
                hashed_password=get_password_hash(CANONICAL_PASSWORD),
                is_admin=True,
                is_active=True,
                role="Admin",
            )
            session.add(admin)
            session.commit()
            print(f"[Admin] Created fresh admin user: {NEW_EMAIL}")
        else:
            # 4. Sync password and ensure admin status for existing/migrated user
            needs_update = False
            if not verify_password(CANONICAL_PASSWORD, existing.hashed_password):
                existing.hashed_password = get_password_hash(CANONICAL_PASSWORD)
                needs_update = True
                print(f"[Admin] Password synchronized for: {existing.email}")
            
            if not existing.is_admin:
                existing.is_admin = True
                needs_update = True
            
            if needs_update:
                session.add(existing)
                session.commit()
            else:
                print(f"[Admin] Admin user verified: {existing.email}")

def init_tracks():
    """
    Ensures the admin user has the default tracks.
    """
    with Session(engine) as session:
        users = session.exec(select(User)).all()
        for user in users:
            default_tracks = [
                {"name": "PhD Applications", "icon": "graduation-cap", "color": "#3b82f6", "category": "PhD"},
                {"name": "Govt Jobs", "icon": "landmark", "color": "#ef4444", "category": "Govt"},
                {"name": "National Private", "icon": "building-2", "color": "#f59e0b", "category": "Private_National"},
                {"name": "International Private", "icon": "globe", "color": "#10b981", "category": "Private_Intl"}
            ]
            
            track_map = {}
            for dt in default_tracks:
                track = session.exec(
                    select(Track).where(Track.user_id == user.id, Track.name == dt["name"])
                ).first()
                if not track:
                    track = Track(
                        name=dt["name"], 
                        icon=dt["icon"], 
                        color=dt["color"], 
                        user_id=user.id, 
                        is_default=True
                    )
                    session.add(track)
                    session.flush()
                track_map[dt["category"]] = track.id
            
            # Migrate legacy applications
            apps = session.exec(select(Application).where(Application.user_id == user.id, Application.track_id == None)).all()
            for app in apps:
                app.track_id = track_map.get(app.category)
                session.add(app)
                
        session.commit()

def auto_migrate():
    """
    Automatically add missing columns to existing tables.
    Provides diagnostic info for debugging schema mismatches.
    """
    from sqlalchemy import text
    results = []
    with Session(engine) as session:
        migrations = {
            "university": [
                ("reminders_enabled", "BOOLEAN DEFAULT 1"),
                ("reminder_days", "VARCHAR"),
            ],
            "application": [
                ("application_type", "VARCHAR DEFAULT 'Central'"),
                ("country", "VARCHAR"),
                ("phd_topic", "TEXT"),
                ("email_deadline", "VARCHAR"),
                ("sop_draft", "TEXT"),
                ("cover_letter_draft", "TEXT"),
                ("eoi_draft", "TEXT"),
                ("priority", "VARCHAR DEFAULT 'Medium'"),
                ("created_at", "DATETIME DEFAULT CURRENT_TIMESTAMP"),
                ("professor_name", "VARCHAR"),
                ("source_link", "VARCHAR"),
                ("application_link", "VARCHAR"),
                ("feedback", "VARCHAR"),
                ("sort_order", "INTEGER DEFAULT 0"),
                ("lor_draft", "TEXT"),
                ("reminders_enabled", "BOOLEAN DEFAULT 1"),
                ("reminder_days", "VARCHAR"),
            ],
            "user": [
                ("telegram_bot_token", "VARCHAR"),
                ("alert_interval", "VARCHAR DEFAULT 'daily'"),
                ("last_alert_sent", "DATETIME"),
                ("email_notifications", "BOOLEAN DEFAULT 1"),
                ("whatsapp_notifications", "BOOLEAN DEFAULT 0"),
                ("telegram_notifications", "BOOLEAN DEFAULT 0"),
                ("whatsapp_phone", "VARCHAR"),
                ("reminder_days", "VARCHAR DEFAULT '7,3,1,0'"),
                ("alert_preferences", "JSON"),
                ("alert_email", "VARCHAR"),
                ("resend_api_key", "VARCHAR"),
                ("email_configs", "JSON"),
                ("max_daily_alerts", "INTEGER DEFAULT 5"),
                ("email_alert_template", "TEXT"),
                ("telegram_alert_template", "TEXT"),
            ],
            "job": [
                ("reminders_enabled", "BOOLEAN DEFAULT 1"),
                ("reminder_days", "VARCHAR"),
            ],
            "supervisor": [
                ("reminders_enabled", "BOOLEAN DEFAULT 1"),
                ("reminder_days", "VARCHAR"),
            ]
        }
        
        for table, cols in migrations.items():
            for col_name, col_type in cols:
                try:
                    session.exec(text(f'ALTER TABLE "{table}" ADD COLUMN {col_name} {col_type}'))
                    session.commit()
                    results.append(f"Success: {table}.{col_name}")
                except Exception as e:
                    session.rollback()
                    results.append(f"Skipped/Failed: {table}.{col_name} ({str(e)})")
    return results

def get_db_schema(table_name: str):
    from sqlalchemy import text
    with Session(engine) as session:
        if settings.DATABASE_URL.startswith("sqlite"):
            res = session.exec(text(f"PRAGMA table_info({table_name})")).all()
            return [{"name": r[1], "type": r[2]} for r in res]
        else:
            # PostgreSQL
            res = session.exec(text(f"SELECT column_name, data_type FROM information_schema.columns WHERE table_name = '{table_name}'")).all()
            return [{"name": r[0], "type": r[1]} for r in res]

def init_db():
    SQLModel.metadata.create_all(engine)
    auto_migrate()
    seed_admin_user()
    init_tracks()

def get_session():
    with Session(engine) as session:
        yield session
