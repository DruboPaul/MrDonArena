from sqlmodel import Session, select
from app.db.session import engine
from app.models.models import User
from app.core.security import get_password_hash
from datetime import datetime, timedelta

def seed_tiered_users():
    print("[Seed] Seeding tiered users...")
    with Session(engine) as session:
        users_to_create = [
            {
                "email": "standard@example.com",
                "password": "pass123",
                "tier": "Standard",
                "role": "Masters"
            },
            {
                "email": "premium@example.com",
                "password": "pass123",
                "tier": "Premium",
                "role": "PhD_Applicant"
            },
            {
                "email": "elite@example.com",
                "password": "pass123",
                "tier": "Elite",
                "role": "PostDoc"
            }
        ]

        for u_data in users_to_create:
            existing = session.exec(select(User).where(User.email == u_data["email"])).first()
            if not existing:
                user = User(
                    email=u_data["email"],
                    hashed_password=get_password_hash(u_data["password"]),
                    tier=u_data["tier"],
                    role=u_data["role"],
                    is_active=True,
                    is_admin=False,
                    subscription_end=datetime.utcnow() + timedelta(days=365)
                )
                session.add(user)
                print(f"[Create] Created {u_data['tier']} user: {u_data['email']}")
            else:
                # Update tier if already exists
                existing.tier = u_data["tier"]
                existing.role = u_data["role"]
                session.add(existing)
                print(f"[Update] Updated existing user to {u_data['tier']}: {u_data['email']}")
        
        session.commit()
    print("Seeding complete.")

if __name__ == "__main__":
    seed_tiered_users()
