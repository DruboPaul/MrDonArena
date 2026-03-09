from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from typing import List, Any, Optional

from app.api import deps
from app.models.academic import Professor, ProfessorCreate, AcademicProfessorRead, ProfessorUpdate

router = APIRouter()

@router.get("/", response_model=List[AcademicProfessorRead])
def read_professors(
    skip: int = 0,
    limit: int = 100,
    university_id: Optional[int] = None,
    db: Session = Depends(deps.get_session),
) -> Any:
    """
    Retrieve professors.
    """
    query = select(Professor)
    if university_id:
        query = query.where(Professor.university_id == university_id)
    professors = db.exec(query.offset(skip).limit(limit)).all()
    return professors

@router.post("/", response_model=AcademicProfessorRead)
def create_professor(
    *,
    db: Session = Depends(deps.get_session),
    professor_in: ProfessorCreate,
) -> Any:
    """
    Create new professor.
    """
    professor = Professor.model_validate(professor_in)
    db.add(professor)
    db.commit()
    db.refresh(professor)
    return professor

@router.patch("/{professor_id}", response_model=AcademicProfessorRead)
def update_professor(
    *,
    db: Session = Depends(deps.get_session),
    professor_id: int,
    professor_in: ProfessorUpdate,
) -> Any:
    """
    Update a professor.
    """
    professor = db.get(Professor, professor_id)
    if not professor:
        raise HTTPException(status_code=404, detail="Professor not found")
    
    update_data = professor_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(professor, field, value)
    
    db.add(professor)
    db.commit()
    db.refresh(professor)
    return professor

@router.get("/{professor_id}", response_model=AcademicProfessorRead)
def read_professor(
    *,
    db: Session = Depends(deps.get_session),
    professor_id: int,
) -> Any:
    """
    Get professor by ID.
    """
    professor = db.get(Professor, professor_id)
    if not professor:
        raise HTTPException(status_code=404, detail="Professor not found")
    return professor

@router.delete("/{professor_id}", response_model=AcademicProfessorRead)
def delete_professor(
    *,
    db: Session = Depends(deps.get_session),
    professor_id: int,
) -> Any:
    """
    Delete a professor.
    """
    professor = db.get(Professor, professor_id)
    if not professor:
        raise HTTPException(status_code=404, detail="Professor not found")
    db.delete(professor)
    db.commit()
    return professor
