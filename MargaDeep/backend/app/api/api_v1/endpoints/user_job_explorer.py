from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select, or_
from typing import List, Optional
from app.api import deps
from app.db.session import get_session
from app.models.models import User
from app.models.job_system import JobResource, JobResourceRead, JobOffer

router = APIRouter()

@router.get("/resources", response_model=List[JobResourceRead])
def explore_resources(
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
    query: Optional[str] = None,
    category: Optional[str] = None,
    country: Optional[str] = None,
    industry: Optional[str] = None,
):
    """
    Search curated job resources.
    This is accessible to all authenticated users.
    """
    statement = select(JobResource).where(JobResource.is_active == True)
    
    if category:
        statement = statement.where(JobResource.category == category)
    if country:
        statement = statement.where(JobResource.country == country)
    if industry:
        statement = statement.where(JobResource.industry == industry)
    if query:
        statement = statement.where(
            or_(
                JobResource.name.contains(query),
                JobResource.details.contains(query)
            )
        )
    
    return db.exec(statement).all()

@router.get("/offers")
def get_personalized_offers(
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user)
):
    """
    Get personalized job offers based on the user's tier.
    Standard users see filtered "Ads". 
    Premium/Elite users see full "Offers".
    """
    tier_list = ["All", current_user.tier]
    statement = select(JobOffer).where(JobOffer.is_active == True).where(JobOffer.target_tier.in_(tier_list))
    
    offers = db.exec(statement).all()
    
    results = []
    for offer in offers:
        resource = offer.resource
        
        if offer.is_ad and current_user.tier == "Standard":
            results.append({
                "offer_id": offer.id,
                "type": "Advertisement",
                "title": f"New {resource.category} Opportunity!",
                "preview": f"Discover a {resource.category} in {resource.country}. Industry: {resource.industry or 'Various'}",
                "action_text": "Upgrade to Pro to see full details",
                "is_limited": True
            })
        else:
            results.append({
                "offer_id": offer.id,
                "type": "Special Offer" if not offer.is_ad else "Recommendation",
                "title": offer.offer_text or resource.name,
                "resource": resource,
                "is_limited": False
            })
            
    return results
