from sqlmodel import Session, select, SQLModel
from app.db.session import engine
from app.core.security import get_password_hash

def create_user():
    # Ensure tables exist (Import all models first)
    from app.models.models import User, AdminSettings, Application
    from app.models.university import University
    from app.models.job import Job
    from app.models.note import Note
    
    SQLModel.metadata.create_all(engine)
    
    with Session(engine) as session:
        email = "admin@example.com"
        user = session.exec(select(User).where(User.email == email)).first()
        if user:
            print(f"User {email} already exists.")
            return

        user = User(
            email=email,
            hashed_password=get_password_hash("drubothedon@18208012@"),
            is_admin=True,
            tier="Elite"
        )
        session.add(user)
        session.commit()
        print(f"Created user: {email} / drubothedon@18208012@")
    
    # Create Premium User
    with Session(engine) as session:
        email = "premium@example.com"
        user = session.exec(select(User).where(User.email == email)).first()
        if user:
            print(f"User {email} already exists.")
            return

        user = User(
            email=email,
            hashed_password=get_password_hash("premium123"),
            is_admin=False,
            tier="Pro"
        )
        session.add(user)
        session.commit()
        print(f"Created user: {email} / premium123")
        
        # Add Rich Dummy Data for Testing Analysis & Reports
        from datetime import date, timedelta
        from app.models.job import Job
        from app.models.academic import University
        import random
        
        today = date.today()
        
        # --- Premium User Data (Rich Portfolio) ---
        statuses = ["Applied", "Review", "Interview", "Offer", "Rejected"]
        
        # 1. PhD Applications (Mix of statuses)
        unis = [
            ("MIT", "PhD CS", "PhD", 7),
            ("Stanford", "PhD AI", "PhD", 14),
            ("Oxford", "DPhil ML", "PhD", 30),
            ("Cambridge", "PhD Robotics", "PhD", 45),
            ("ETH Zurich", "PhD Data Science", "PhD", 2) # Urgent
        ]
        
        for name, prog, cat, days in unis:
            u = University(
                name=name,
                program=prog,
                status=random.choice(statuses),
                category=cat,
                application_deadline=str(today + timedelta(days=days)),
                user_id=user.id,
                country="USA" if "MIT" in name or "Stanford" in name else "UK" if "Oxford" in name else "Switzerland"
            )
            session.add(u)

        # 2. Jobs (Govt & Private)
        jobs = [
            ("Senior Data Scientist", "Google", "Private_Intl", 2),
            ("AI Researcher", "OpenAI", "Private_Intl", 10),
            ("Assistant Director", "Ministry of ICT", "Govt", 20),
            ("Software Engineer", "Pathao", "Private_National", 5),
            ("Lecturer (CS)", "BUET", "Govt", 15)
        ]
        
        for title, org, jtype, days in jobs:
            j = Job(
                title=title,
                organization=org,
                status=random.choice(statuses),
                job_type=jtype,
                deadline=today + timedelta(days=days),
                user_id=user.id
            )
            session.add(j)
            
        # --- Standard User Data (Basic Portfolio) ---
        # Fetch standard user to add data
        std_user = session.exec(select(User).where(User.email == "test@example.com")).first()
        if std_user:
            # Add a few items for standard user
            u1 = University(name="Dhaka University", program="MSc CS", status="Applied", category="PhD", application_deadline=str(today + timedelta(days=10)), user_id=std_user.id, country="Bangladesh")
            j1 = Job(title="Junior Dev", organization="BrainStation 23", status="Applied", job_type="Private_National", deadline=today + timedelta(days=5), user_id=std_user.id)
            session.add(u1)
            session.add(j1)
        
        session.commit()
        print("✅ Created rich dummy applications for Premium & Standard users for Analysis Testing")

if __name__ == "__main__":
    create_user()
