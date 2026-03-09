from sqlmodel import Session, select, SQLModel
from app.db.session import engine
from app.core.security import get_password_hash

def create_user():
    # Ensure tables exist (Import all models first)
    from app.models.models import User, AdminSettings, Application
    from app.models.academic import University
    from app.models.job import Job
    from app.models.note import Note
    from app.models.hr_contact import HRContact
    
    SQLModel.metadata.create_all(engine)
    
    with Session(engine) as session:
        # 1. Admin Account
        admin_email = "admin@gmail.com"
        admin = session.exec(select(User).where(User.email == admin_email)).first()
        if admin:
            admin.hashed_password = get_password_hash("admin123")
            admin.is_admin = True
            admin.tier = "Elite"
            session.add(admin)
            print(f"Updated Admin: {admin_email} / admin123")
        else:
            admin = User(
                email=admin_email,
                hashed_password=get_password_hash("admin123"),
                is_admin=True,
                tier="Elite",
                is_active=True
            )
            session.add(admin)
            print(f"Created Admin: {admin_email} / admin123")

        # 2. General User Account (Standard)
        user_email = "user@gmail.com"
        user = session.exec(select(User).where(User.email == user_email)).first()
        if user:
            user.hashed_password = get_password_hash("user123")
            user.is_admin = False
            user.tier = "Standard"
            session.add(user)
            print(f"Updated User: {user_email} / user123")
        else:
            user = User(
                email=user_email,
                hashed_password=get_password_hash("user123"),
                is_admin=False,
                tier="Standard",
                is_active=True
            )
            session.add(user)
            print(f"Created User: {user_email} / user123")
        
        session.commit()
        
        # Add Rich Dummy Data for user@gmail.com
        from datetime import date, timedelta
        from app.models.job import Job
        from app.models.academic import University
        import random
        
        today = date.today()
        statuses = ["Applied", "Review", "Interview", "Offer", "Rejected"]
        
        # 1. PhD Applications
        unis = [
            ("MIT", "PhD CS", "PhD", 7, "USA", "Drafted high-quality SOP focusing on AI safety.", "Dear Admissions, I am interested in...", "Pending Prof. Smith"),
            ("Stanford", "PhD AI", "PhD", 14, "USA", "SOP draft v2 in progress.", "Application for PhD in AI...", "Confirmed Prof. Jones"),
            ("Oxford", "DPhil ML", "PhD", 30, "UK", "DPhil research proposal draft.", "Inquiry regarding ML research...", "Waiting for reply"),
            ("Cambridge", "MSc Robotics", "MSc", 45, "UK", "Master's motivation letter.", "Application for MSc Robotics...", None),
            ("ETH Zurich", "PhD Data Science", "PhD", 2, "Switzerland", "Urgent SOP review needed.", "PhD Application ETH...", "Requested"),
            ("National University of Singapore", "PhD Quantum", "PhD", 60, "Singapore", "Initial research draft.", "Quantum Computing PhD inquiry...", "Not yet requested")
        ]
        
        for name, prog, cat, days, country, sop, cv, lor in unis:
            u = University(
                name=name,
                program=prog,
                status=random.choice(statuses),
                category=cat,
                application_deadline=str(today + timedelta(days=days)),
                user_id=user.id,
                country=country,
                sop_draft=sop,
                cover_letter_draft=cv,
                description=f"LOR Status: {lor}" if lor else "No LOR needed"
            )
            session.add(u)

        # 2. Jobs
        jobs = [
            ("Senior Data Scientist", "Google", "Private_Intl", 2, "USA", "Matched 90% requirements."),
            ("Software Engineer", "Pathao", "Private_National", 5, "Bangladesh", "Local startup experience helps."),
            ("AI Researcher", "OpenAI", "Private_Intl", 10, "USA", "Focus on LLM optimization."),
            ("Data Analyst", "Shopee", "Private_Intl", 15, "Singapore", "SQL and Python screening next."),
            ("Research Intern", "Microsoft Research", "Private_Intl", 20, "Canada", "Published 2 papers.")
        ]
        
        for title, org, jtype, days, country, notes in jobs:
            j = Job(
                title=title,
                organization=org,
                status=random.choice(statuses),
                job_type=jtype,
                deadline=today + timedelta(days=days),
                user_id=user.id,
                country=country,
                notes=notes
            )
            session.add(j)
            
        session.commit()
        print(f"✅ Created dummy data for {user_email}")

if __name__ == "__main__":
    create_user()
