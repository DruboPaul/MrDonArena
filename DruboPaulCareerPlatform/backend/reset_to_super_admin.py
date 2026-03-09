from sqlmodel import Session, select
from app.db.session import engine
from app.models.models import User, Application, NotificationLog, SecurityAuditLog
from app.models.job import Job
from app.models.note import Note
from app.models.track import Track
from app.core.security import get_password_hash
from datetime import datetime, timedelta

def reset_accounts():
    with Session(engine) as db:
        print("Starting comprehensive database wipe...")
        
        # Delete dependent records first to avoid foreign key constraint issues
        db.query(Application).delete()
        db.query(Job).delete()
        db.query(Note).delete()
        db.query(Track).delete()
        db.query(NotificationLog).delete()
        db.query(SecurityAuditLog).delete()
        db.commit()
        
        # Now delete all users
        db.query(User).delete()
        db.commit()
        print("✅ Database cleanly wiped.")
        
        print("Creating default Super Admin...")
        admin_email = "drubo.paul.research@gmail.com"
        admin_password = "drubothedon@18208012@"
        
        admin_user = User(
            email=admin_email,
            hashed_password=get_password_hash(admin_password),
            is_admin=True,
            tier="Elite",
            role="Admin_Professional",
            is_active=True,
            subscription_end=datetime.utcnow() + timedelta(days=365*10),
        )
        db.add(admin_user)
        db.commit()
        print(f"✅ Super Admin {admin_email} created successfully!")

if __name__ == "__main__":
    reset_accounts()
