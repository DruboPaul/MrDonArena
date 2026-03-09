from sqlmodel import create_engine, SQLModel, Session, select
from app.core.config import settings
# Import models here to ensure they are registered with SQLModel.metadata
from app.models.models import Application, User, AdminSettings, SubscriptionPlan
from app.models.job import Job
from app.models.academic import University, Professor
from app.models.note import Note
from app.models.track import Track
from app.models.batch import Batch, BatchKey, BatchData, SyncLog, PlatformPayment
from app.models.sharing import DataShareKey, DataShareLog
from app.models.models import TokenPackage, TokenPurchase, SpecialReminder, NotificationLog
from app.models.phd_system import PhDResource, PhDOffer
from app.models.message_template import MessageTemplate
from app.models.document_draft import DocumentDraft

# Engine setup — works with both SQLite (dev) and PostgreSQL (prod)
connect_args = {}
if settings.DATABASE_URL.startswith("sqlite"):
    connect_args = {"check_same_thread": False}

engine = create_engine(
    settings.DATABASE_URL,
    echo=False,
    connect_args=connect_args,
    pool_pre_ping=True,  # Auto-reconnect on stale connections
)

def seed_plans():
    """
    Seed default subscription plans.
    """
    with Session(engine) as session:
        plans = [
            SubscriptionPlan(name="Standard", max_applications=5, daily_alert_limit=0, has_telegram_alerts=False, price_bdt=0),
            SubscriptionPlan(name="Premium", max_applications=-1, daily_alert_limit=1, has_telegram_alerts=True, price_bdt=500),
            SubscriptionPlan(name="Elite", max_applications=-1, daily_alert_limit=5, has_telegram_alerts=True, price_bdt=1000)
        ]
        
        for plan in plans:
            existing = session.get(SubscriptionPlan, plan.name)
            if not existing:
                session.add(plan)
                print(f"[Plan] Created default plan: {plan.name}")
        session.commit()

def seed_token_packages():
    """Seed default token packages."""
    with Session(engine) as session:
        packages = [
            TokenPackage(name="Starter Pack", token_count=5, price_bdt=50),
            TokenPackage(name="Pro Bundle", token_count=20, price_bdt=180),
            TokenPackage(name="Ultimate Access", token_count=100, price_bdt=800)
        ]
        
        for pkg in packages:
            existing = session.exec(select(TokenPackage).where(TokenPackage.name == pkg.name)).first()
            if not existing:
                session.add(pkg)
                print(f"[Token] Created token package: {pkg.name}")
        session.commit()

def init_tracks():
    """
    Ensures every user has the default tracks and migrates legacy applications.
    """
    with Session(engine) as session:
        users = session.exec(select(User)).all()
        for user in users:
            # 1. Create Default Tracks if missing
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
                    session.flush() # Get ID
                track_map[dt["category"]] = track.id
            
            # 2. Migrate legacy applications
            apps = session.exec(select(Application).where(Application.user_id == user.id, Application.track_id == None)).all()
            for app in apps:
                app.track_id = track_map.get(app.category)
                session.add(app)
                
        session.commit()

def init_db():
    SQLModel.metadata.create_all(engine)
    seed_plans()
    seed_token_packages()
    init_tracks()

def get_session():
    with Session(engine) as session:
        yield session
