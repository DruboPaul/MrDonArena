from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select, or_
from typing import List, Optional
from app.api import deps
from app.db.session import get_session
from app.models.models import User
from app.models.phd_system import PhDResource, PhDResourceRead, PhDOffer

router = APIRouter()

@router.get("/resources", response_model=List[PhDResourceRead])
def explore_resources(
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
    query: Optional[str] = None,
    category: Optional[str] = None,
    country: Optional[str] = None
):
    """
    Search curated PhD resources.
    This is accessible to all authenticated users.
    """
    statement = select(PhDResource).where(PhDResource.is_active == True)
    
    if category:
        statement = statement.where(PhDResource.category == category)
    if country:
        statement = statement.where(PhDResource.country == country)
    if query:
        statement = statement.where(
            or_(
                PhDResource.name.contains(query),
                PhDResource.details.contains(query)
            )
        )
    
    return db.exec(statement).all()

@router.get("/offers")
def get_personalized_offers(
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user)
):
    """
    Get personalized PhD offers based on the user's tier.
    Standard users see filtered "Ads". 
    Premium/Elite users see full "Offers".
    """
    # 1. Get offers targeting the user's tier or "All"
    tier_list = ["All", current_user.tier]
    statement = select(PhDOffer).where(PhDOffer.is_active == True).where(PhDOffer.target_tier.in_(tier_list))
    
    offers = db.exec(statement).all()
    
    results = []
    for offer in offers:
        resource = offer.resource
        
        # Logic: If it's an "Ad" (is_ad=True) and User is Standard, hide some details
        if offer.is_ad and current_user.tier == "Standard":
            results.append({
                "offer_id": offer.id,
                "type": "Advertisement",
                "title": f"New {resource.category} Opportunity!",
                "preview": f"Discover a {resource.category} in {resource.country}. Research focus: {resource.name}",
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
