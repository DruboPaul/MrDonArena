from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from typing import List, Optional
from app.api import deps
from app.db.session import get_session
from app.models.models import User
from app.models.phd_system import PhDResource, PhDResourceCreate, PhDResourceRead, PhDOffer, PhDOfferCreate, PhDOfferRead

router = APIRouter()

# Resource Management
@router.post("/resources", response_model=PhDResourceRead)
def create_resource(
    *,
    db: Session = Depends(get_session),
    resource_in: PhDResourceCreate,
    current_user: User = Depends(deps.get_current_admin_user),
):
    resource = PhDResource.from_orm(resource_in)
    db.add(resource)
    db.commit()
    db.refresh(resource)
    return resource

@router.get("/resources", response_model=List[PhDResourceRead])
def list_resources(
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_admin_user),
    skip: int = 0,
    limit: int = 100,
):
    return db.exec(select(PhDResource).offset(skip).limit(limit)).all()

@router.put("/resources/{resource_id}", response_model=PhDResourceRead)
def update_resource(
    resource_id: int,
    resource_in: PhDResourceCreate,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_admin_user),
):
    resource = db.get(PhDResource, resource_id)
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")
    
    resource_data = resource_in.dict(exclude_unset=True)
    for key, value in resource_data.items():
        setattr(resource, key, value)
    
    db.add(resource)
    db.commit()
    db.refresh(resource)
    return resource

@router.delete("/resources/{resource_id}")
def delete_resource(
    resource_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_admin_user),
):
    resource = db.get(PhDResource, resource_id)
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")
    db.delete(resource)
    db.commit()
    return {"status": "success"}

# Offer / Ad Management
@router.post("/offers", response_model=PhDOfferRead)
def create_offer(
    *,
    db: Session = Depends(get_session),
    offer_in: PhDOfferCreate,
    current_user: User = Depends(deps.get_current_admin_user),
):
    # Verify resource exists
    resource = db.get(PhDResource, offer_in.resource_id)
    if not resource:
        raise HTTPException(status_code=404, detail="PhD Resource not found")
        
    offer = PhDOffer.from_orm(offer_in)
    db.add(offer)
    db.commit()
    db.refresh(offer)
    return offer

@router.get("/offers", response_model=List[PhDOfferRead])
def list_offers(
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_admin_user),
):
    return db.exec(select(PhDOffer)).all()

@router.delete("/offers/{offer_id}")
def delete_offer(
    offer_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_admin_user),
):
    offer = db.get(PhDOffer, offer_id)
    if not offer:
        raise HTTPException(status_code=404, detail="Offer not found")
    db.delete(offer)
    db.commit()
    return {"status": "success"}
