from sqlmodel import Session, select
from app.db.session import engine
from app.models.phd_system import PhDResource, PhDOffer
from datetime import datetime

def seed_phd_system():
    print("[PhD Seed] Seeding Global PhD Resources...")
    with Session(engine) as session:
        # 1. Create Resources
        resources = [
            PhDResource(
                category="University",
                name="University of Oxford",
                country="UK",
                details="World-leading research opportunities in AI and Ethics.",
                link="https://www.ox.ac.uk"
            ),
            PhDResource(
                category="Professor",
                name="Dr. Alan Turing Jr.",
                country="USA",
                details="Looking for students interested in Decentralized AI.",
                link="https://example.com/turing"
            ),
            PhDResource(
                category="Scholarship",
                name="Global Excellence Scholarship",
                country="Australia",
                details="Fully funded scholarship for international PhD students.",
                link="https://example.com/scholarship"
            )
        ]
        
        for res in resources:
            existing = session.exec(select(PhDResource).where(PhDResource.name == res.name)).first()
            if not existing:
                session.add(res)
                session.flush() # Get ID
                
                # 2. Create Offers/Ads for these resources
                if res.name == "University of Oxford":
                    # Premium Offer
                    offer = PhDOffer(
                        resource_id=res.id,
                        target_tier="Pro",
                        offer_text="Exclusive PhD Opportunity at Oxford for Pro Members!",
                        is_ad=False
                    )
                elif res.name == "Dr. Alan Turing Jr.":
                    # Elite Offer
                    offer = PhDOffer(
                        resource_id=res.id,
                        target_tier="Elite",
                        offer_text="Direct connection with Dr. Turing for Elite Pilots.",
                        is_ad=False
                    )
                else:
                    # Public Ad
                    offer = PhDOffer(
                        resource_id=res.id,
                        target_tier="All",
                        offer_text="Fully Funded Scholarship Alert!",
                        is_ad=True
                    )
                session.add(offer)

        session.commit()
    print("[PhD Seed] Seeding complete.")

if __name__ == "__main__":
    seed_phd_system()
