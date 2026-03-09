from sqlmodel import Session, select, SQLModel
from app.db.session import engine
from app.core.security import get_password_hash
from datetime import datetime, date, timedelta
import random

# Import all models to ensure they are registered with SQLModel
from app.models.models import User, AdminSettings, Application, SubscriptionPlan, SecurityAuditLog
from app.models.academic import University
from app.models.job import Job
from app.models.note import Note
from app.models.track import Track
from app.models.professor import Professor

def seed_data():
    print("Starting database seeding...")
    SQLModel.metadata.create_all(engine)
    
    with Session(engine) as session:
        # 1. Seed Subscription Plans
        if not session.exec(select(SubscriptionPlan)).first():
            print("[Plans] Seeding Subscription Plans...")
            plans = [
                SubscriptionPlan(name="Free", max_applications=5, daily_alert_limit=1, has_telegram_alerts=False, has_ai_insights=False, price_bdt=0),
                SubscriptionPlan(name="Pro", max_applications=50, daily_alert_limit=10, has_telegram_alerts=True, has_ai_insights=True, price_bdt=500),
                SubscriptionPlan(name="Elite", max_applications=-1, daily_alert_limit=100, has_telegram_alerts=True, has_ai_insights=True, price_bdt=1500)
            ]
            session.add_all(plans)
            session.commit()

        # 2. Seed Admin Settings
        if not session.exec(select(AdminSettings)).first():
            print("[Settings] Seeding Admin Settings...")
            settings = AdminSettings()
            session.add(settings)
            session.commit()

        # 3. Seed Users
        users_to_create = [] # Consolidated to single admin in create_production_accounts.py

        
        created_users = []
        for email, password, is_admin, tier in users_to_create:
            user = session.exec(select(User).where(User.email == email)).first()
            if not user:
                print(f"[User] Creating user: {email}")
                user = User(
                    email=email,
                    hashed_password=get_password_hash(password),
                    is_admin=is_admin,
                    tier=tier,
                    is_active=True
                )
                session.add(user)
                session.commit()
                session.refresh(user)
            created_users.append(user)

        # 4. Seed Applications & Related Data
        for user in created_users:
            if not session.exec(select(Application).where(Application.user_id == user.id)).first():
                print(f"[Data] Seeding applications for {user.email}...")
                
                # PhD Application
                app_phd = Application(
                    title="PhD in Computer Science at MIT",
                    category="PhD",
                    status="Interview",
                    user_id=user.id,
                    deadline=(date.today() + timedelta(days=10)).isoformat()
                )
                session.add(app_phd)
                session.commit()
                session.refresh(app_phd)
                
                uni = University(
                    name="MIT",
                    country="USA",
                    status="Interview",
                    user_id=user.id
                )
                session.add(uni)
                
                # Govt Job
                app_govt = Application(
                    title="Assistant Director - Ministry of ICT",
                    category="Govt",
                    status="Applied",
                    user_id=user.id,
                    deadline=(date.today() + timedelta(days=20)).isoformat()
                )
                session.add(app_govt)
                session.commit()
                session.refresh(app_govt)
                
                job_govt = Job(
                    title="Assistant Director",
                    organization="Ministry of ICT",
                    job_type="Govt",
                    country="Bangladesh",
                    status="Applied",
                    user_id=user.id
                )
                session.add(job_govt)
                
                # Private Job
                app_pvt = Application(
                    title="Senior Software Engineer - Google",
                    category="Private_Intl",
                    status="Review",
                    user_id=user.id,
                    deadline=(date.today() + timedelta(days=5)).isoformat()
                )
                session.add(app_pvt)
                session.commit()
                session.refresh(app_pvt)
                
                job_pvt = Job(
                    title="Senior Software Engineer",
                    organization="Google",
                    job_type="Private_Intl",
                    country="USA",
                    status="Review",
                    user_id=user.id
                )
                session.add(job_pvt)
                
                session.commit()

    print("Database seeding complete.")

if __name__ == "__main__":
    seed_data()
