from sqlmodel import Session, select
from app.db.session import engine
from app.models.models import User
from app.models.job import Job
from datetime import date

def seed_user_jobs():
    with Session(engine) as db:
        user = db.exec(select(User).where(User.email == "drubo.paul.research@gmail.com")).first()
        if not user:
            print("User not found!")
            return

        jobs = [
            Job(
                title="Data Scientist",
                organization="City Futures Research Centre, UNSW",
                job_type="Private_Intl",
                country="Australia",
                status="Applied",
                apply_date=date(2026, 2, 26),
                notes="Application confirmation received via email from recruitment@unsw.edu.au.",
                user_id=user.id
            ),
            Job(
                title="Solution Specialist",
                organization="Esri Bangladesh",
                job_type="Private_National",
                country="Bangladesh",
                status="Applied",
                deadline=date(2026, 3, 31),
                apply_date=date(2026, 2, 26),
                notes="Recruitment Specialist: Fionn Yee. Submitted via Humanforce Talent portal.",
                user_id=user.id
            )
        ]

        for job in jobs:
            # Check if exists to avoid duplicates
            existing = db.exec(select(Job).where(
                Job.title == job.title, 
                Job.organization == job.organization, 
                Job.user_id == user.id
            )).first()
            
            if not existing:
                db.add(job)
                print(f"Added job: {job.title} at {job.organization}")
            else:
                print(f"Job already exists: {job.title} at {job.organization}")

        db.commit()
        print("✅ User jobs seeded successfully!")

if __name__ == "__main__":
    seed_user_jobs()
