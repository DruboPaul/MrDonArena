"""
Create production accounts for MargaDeep:
- 3 Admin accounts (Elite tier, same password)
- 1 separate Elite tier user account (non-admin)

Note: drubo.paul.research@gmail.com is listed as BOTH admin and elite user
with DIFFERENT passwords. We create it as Admin (higher privilege) with admin password.
The elite user account uses a SEPARATE entry.
"""
from sqlmodel import Session, select
from app.db.session import engine
from app.models.models import User
from app.core.security import get_password_hash
from datetime import datetime, timedelta

def create_accounts():
    with Session(engine) as db:
        # --- ADMIN ACCOUNTS ---
        admin_accounts = [
            {"email": "drubo.paul.research@gmail.com", "password": "drubothedon@18208012"},
        ]

        for acc in admin_accounts:
            existing = db.exec(select(User).where(User.email == acc["email"])).first()
            if existing:
                existing.hashed_password = get_password_hash(acc["password"])
                existing.is_admin = True
                existing.tier = "Elite"
                existing.subscription_end = datetime.utcnow() + timedelta(days=365*10)
                db.add(existing)
                print(f"  [UPDATE] Admin: {acc['email']}")
            else:
                user = User(
                    email=acc["email"],
                    hashed_password=get_password_hash(acc["password"]),
                    is_admin=True,
                    tier="Elite",
                    role="General",
                    subscription_end=datetime.utcnow() + timedelta(days=365*10),
                )
                db.add(user)
                print(f"  [CREATE] Admin: {acc['email']}")

        db.commit()
        print("\n✅ All production accounts created/updated successfully!")

if __name__ == "__main__":
    print("Creating production accounts...")
    create_accounts()
