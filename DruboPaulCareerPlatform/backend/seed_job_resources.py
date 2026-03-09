from sqlmodel import Session, select
from app.db.session import engine
from app.models.job_system import JobResource
from datetime import datetime

def seed_job_resources():
    with Session(engine) as db:
        resources = [
            JobResource(
                category="Company",
                name="UNSW Sydney",
                country="Australia",
                industry="Education / Research",
                details="University of New South Wales, a leading research-intensive university in Sydney, Australia.",
                link="https://www.unsw.edu.au/",
                is_active=True
            ),
            JobResource(
                category="Company",
                name="Esri Bangladesh",
                country="Bangladesh",
                industry="GIS / Technology",
                details="The official distributor of Esri software in Bangladesh, specializing in Geographic Information Systems.",
                link="https://www.esribangladesh.com.bd/",
                is_active=True
            )
        ]

        for res in resources:
            existing = db.exec(select(JobResource).where(JobResource.name == res.name)).first()
            if not existing:
                db.add(res)
                print(f"Added resource: {res.name}")
            else:
                print(f"Resource already exists: {res.name}")

        db.commit()
        print("✅ Job resources seeded successfully!")

if __name__ == "__main__":
    seed_job_resources()
