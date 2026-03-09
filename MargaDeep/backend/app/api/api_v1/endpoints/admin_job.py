from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from typing import List, Optional
from app.api import deps
from app.db.session import get_session
from app.models.models import User
from app.models.job_system import JobResource, JobResourceCreate, JobResourceRead, JobOffer, JobOfferCreate, JobOfferRead

router = APIRouter()

# Resource Management
@router.post("/resources", response_model=JobResourceRead)
def create_resource(
    *,
    db: Session = Depends(get_session),
    resource_in: JobResourceCreate,
    current_user: User = Depends(deps.get_current_admin_user),
):
    resource = JobResource.from_orm(resource_in)
    db.add(resource)
    db.commit()
    db.refresh(resource)
    return resource

@router.get("/resources", response_model=List[JobResourceRead])
def list_resources(
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_admin_user),
    skip: int = 0,
    limit: int = 100,
):
    return db.exec(select(JobResource).offset(skip).limit(limit)).all()

@router.put("/resources/{resource_id}", response_model=JobResourceRead)
def update_resource(
    resource_id: int,
    resource_in: JobResourceCreate,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_admin_user),
):
    resource = db.get(JobResource, resource_id)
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
    resource = db.get(JobResource, resource_id)
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")
    db.delete(resource)
    db.commit()
    return {"status": "success"}

# Offer / Ad Management
@router.post("/offers", response_model=JobOfferRead)
def create_offer(
    *,
    db: Session = Depends(get_session),
    offer_in: JobOfferCreate,
    current_user: User = Depends(deps.get_current_admin_user),
):
    # Verify resource exists
    resource = db.get(JobResource, offer_in.resource_id)
    if not resource:
        raise HTTPException(status_code=404, detail="Job Resource not found")
        
    offer = JobOffer.from_orm(offer_in)
    db.add(offer)
    db.commit()
    db.refresh(offer)
    return offer

@router.get("/offers", response_model=List[JobOfferRead])
def list_offers(
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_admin_user),
):
    return db.exec(select(JobOffer)).all()

@router.delete("/offers/{offer_id}")
def delete_offer(
    offer_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_admin_user),
):
    offer = db.get(JobOffer, offer_id)
    if not offer:
        raise HTTPException(status_code=404, detail="Offer not found")
    db.delete(offer)
    db.commit()
    return {"status": "success"}
