from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from typing import List, Any, Optional

from app.api import deps
from app.models.job import Job, JobCreate, JobRead, JobUpdate, JobReadWithHR
from app.models.hr_contact import HRContact, HRContactCreate, HRContactUpdate, HRContactRead
from app.models.models import User

router = APIRouter()

@router.get("/", response_model=List[JobRead])
def read_jobs(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(deps.get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Retrieve jobs belonging to the current user.
    """
    jobs = db.exec(select(Job).where(Job.user_id == current_user.id).offset(skip).limit(limit)).all()
    return jobs

@router.post("/", response_model=JobRead)
def create_job(
    *,
    db: Session = Depends(deps.get_session),
    current_user: User = Depends(deps.get_current_user),
    job_in: JobCreate,
) -> Any:
    """
    Create new job application.
    """
    # Fix: Inject user_id before validation to satisfy required field in Job model
    job_data = job_in.model_dump()
    job_data["user_id"] = current_user.id
    job = Job.model_validate(job_data)
    db.add(job)
    db.commit()
    db.refresh(job)
    return job

@router.patch("/{job_id}", response_model=JobRead)
def update_job(
    *,
    db: Session = Depends(deps.get_session),
    job_id: int,
    job_in: JobUpdate,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Update a job application.
    """
    job = db.get(Job, job_id)
    if not job or job.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Job application not found")
    
    update_data = job_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(job, field, value)
        
    db.add(job)
    db.commit()
    db.refresh(job)
    return job

@router.get("/{job_id}", response_model=JobRead)
def read_job(
    *,
    db: Session = Depends(deps.get_session),
    job_id: int,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Get job by ID (only if owned by user).
    """
    job = db.get(Job, job_id)
    if not job or job.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Job not found")
    return job

@router.delete("/{job_id}", response_model=JobRead)
def delete_job(
    *,
    db: Session = Depends(deps.get_session),
    job_id: int,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Delete a job application.
    """
    job = db.get(Job, job_id)
    if not job or job.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Job application not found")
    db.delete(job)
    db.commit()
    return job

# --- HR Contact Endpoints ---

@router.get("/hr/", response_model=List[HRContactRead])
def read_hr_contacts(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(deps.get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    contacts = db.exec(select(HRContact).where(HRContact.user_id == current_user.id).offset(skip).limit(limit)).all()
    return contacts

@router.post("/hr/", response_model=HRContactRead)
def create_hr_contact(
    *,
    db: Session = Depends(deps.get_session),
    current_user: User = Depends(deps.get_current_user),
    contact_in: HRContactCreate,
) -> Any:
    # Fix: Inject user_id before validation
    contact_data = contact_in.model_dump()
    contact_data["user_id"] = current_user.id
    contact = HRContact.model_validate(contact_data)
    db.add(contact)
    db.commit()
    db.refresh(contact)
    return contact

@router.patch("/hr/{contact_id}", response_model=HRContactRead)
def update_hr_contact(
    *,
    db: Session = Depends(deps.get_session),
    contact_id: int,
    contact_in: HRContactUpdate,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    contact = db.get(HRContact, contact_id)
    if not contact or contact.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="HR Contact not found")
        
    update_data = contact_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(contact, field, value)
        
    db.add(contact)
    db.commit()
    db.refresh(contact)
    return contact

@router.delete("/hr/{contact_id}", response_model=HRContactRead)
def delete_hr_contact(
    *,
    db: Session = Depends(deps.get_session),
    contact_id: int,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    contact = db.get(HRContact, contact_id)
    if not contact or contact.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="HR Contact not found")
    db.delete(contact)
    db.commit()
    return contact
