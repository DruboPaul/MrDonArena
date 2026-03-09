"""
Link seeded universities to the Application model so they show up in the main dashboard.
"""
import sys
sys.path.insert(0, '.')

from sqlmodel import Session, select
from app.db.session import engine
from app.models.models import User, Application
from app.models.academic import University

def link():
    with Session(engine) as session:
        # Find the super admin user
        user = session.exec(select(User).where(User.email == "drubo.paul.research@gmail.com")).first()
        if not user:
            print("❌ User drubo.paul.research@gmail.com not found!")
            return
        
        # Get all universities for this user
        unis = session.exec(select(University).where(University.user_id == user.id)).all()
        print(f"📊 Found {len(unis)} universities for {user.email}")
        
        added = 0
        for uni in unis:
            # Check if an application already exists for this university name
            existing_app = session.exec(
                select(Application).where(
                    Application.user_id == user.id,
                    Application.title == uni.name
                )
            ).first()
            
            if existing_app:
                print(f"⏭️  Skipping application for {uni.name} (already exists)")
                continue
            
            # Create a corresponding application
            app = Application(
                user_id=user.id,
                university_id=uni.id,
                category="PhD",
                title=uni.name,
                role="PhD Candidate",
                status=uni.status if uni.status != "Not Started" else "Applied", # Map roughly
                deadline=uni.application_deadline,
                source_link=uni.website,
                description=uni.notes
            )
            session.add(app)
            added += 1
            print(f"✅ Created application for: {uni.name}")
        
        session.commit()
        print(f"\n🎉 Successfully linked {added} universities to the Application tracking system.")

if __name__ == "__main__":
    link()
