from sqlmodel import Session, select, delete
from app.db.session import engine
from app.models.models import User
from app.core.security import get_password_hash
from datetime import datetime, timedelta

def reset_and_consolidate():
    print("🚀 Starting Admin System Consolidation...")
    
    with Session(engine) as db:
        # 1. Delete ALL existing users
        print("🧹 Clearing all existing user accounts...")
        statement = delete(User)
        result = db.exec(statement)
        db.commit()
        print(f"✅ Users cleared.")

        # 2. Create the Single Primary Admin
        admin_email = "drubo.paul.research@gmail.com"
        admin_pass = "drubothedon@18208012"
        
        print(f"👤 Creating primary admin: {admin_email}")
        
        # Salted hash for security
        hashed_pass = get_password_hash(admin_pass)
        
        admin_user = User(
            email=admin_email,
            hashed_password=hashed_pass,
            is_admin=True,
            tier="Elite",
            role="Admin_Professional",
            is_active=True,
            subscription_end=datetime.utcnow() + timedelta(days=365*10), # 10 years
            reminder_days="7,3,1,0"
        )
        
        db.add(admin_user)
        db.commit()
        print(f"✅ Admin account created and secured.")
        
    print("\n🎉 Consolidation Complete! Only one admin exists.")

if __name__ == "__main__":
    reset_and_consolidate()
