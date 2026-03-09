from sqlmodel import Session, create_engine, select
from sqlmodel import Session, create_engine, select
from app.models.models import SubscriptionPlan, User, Application
from app.models.track import Track
from app.models.note import Note
from app.models.job import Job
from app.models.academic import University, Professor

# Database URL from .env
DATABASE_URL = "sqlite:///./career_tracker.db"
engine = create_engine(DATABASE_URL)

def upgrade_free_plan():
    with Session(engine) as session:
        # Check if plan exists
        plan = session.get(SubscriptionPlan, "Free")
        if not plan:
            print("Creating Free plan found.")
            plan = SubscriptionPlan(name="Free", max_applications=100)
            session.add(plan)
        else:
            print(f"Updating Free plan limit from {plan.max_applications} to 100.")
            plan.max_applications = 100
            session.add(plan)
        
        session.commit()
        print("Done.")

if __name__ == "__main__":
    upgrade_free_plan()
