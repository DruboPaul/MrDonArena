from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from typing import List, Any
from sqlalchemy.orm import selectinload

from app.api import deps
from app.api.deps_subscriptions import check_subscription_limit
from app.models.academic import University, UniversityCreate, AcademicUniversityRead, UniversityBase, Professor
from app.models.models import User

router = APIRouter()

@router.get("/", response_model=List[AcademicUniversityRead])
def read_universities(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(deps.get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Retrieve universities belonging to the current user (with professors).
    """
    statement = (
        select(University)
        .where(University.user_id == current_user.id)
        .offset(skip)
        .limit(limit)
        .options(selectinload(University.professors))
    )
    universities = db.exec(statement).all()
    return universities

# Removed redundant import

@router.post("/", response_model=AcademicUniversityRead, dependencies=[Depends(check_subscription_limit)])
def create_university(
    *,
    db: Session = Depends(deps.get_session),
    university_in: UniversityCreate,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Create new university.
    """
    # Separate professors data from university data
    professors_data = university_in.professors
    university_dict = university_in.model_dump(exclude={"professors"})
    
    university = University.model_validate(university_dict)
    university.user_id = current_user.id
    db.add(university)
    
    # PHASE 1B FIX: Re-verify limit inside the function to minimize race condition window
    check_subscription_limit(current_user, db)
    
    db.commit()
    db.refresh(university)
    
    # Create professors linked to this university
    for prof_in in professors_data:
        professor = Professor.model_validate(prof_in)
        professor.university_id = university.id
        db.add(professor)
    
    db.commit()
    db.refresh(university)
    return university

@router.get("/{university_id}", response_model=AcademicUniversityRead)
def read_university(
    *,
    db: Session = Depends(deps.get_session),
    university_id: int,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Get university by ID (only if owned by user).
    """
    university = db.get(University, university_id)
    if not university or university.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="University not found")
    return university

@router.delete("/{university_id}", response_model=AcademicUniversityRead)
def delete_university(
    *,
    db: Session = Depends(deps.get_session),
    university_id: int,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Delete a university (only if owned by user).
    """
    university = db.get(University, university_id)
    if not university or university.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="University not found")
    db.delete(university)
    db.commit()
    return university
