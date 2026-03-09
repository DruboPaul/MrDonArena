from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from app.api import deps
from app.db.session import get_session
from app.models.models import Application, User
from app.models.application_professor import (
    ApplicationProfessor,
    ApplicationProfessorCreate,
    ApplicationProfessorUpdate,
    ApplicationProfessorRead,
)

router = APIRouter()


@router.get("/{application_id}/professors", response_model=List[ApplicationProfessorRead])
def list_professors(
    *,
    db: Session = Depends(get_session),
    application_id: int,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """List all professors for an application."""
    app = db.get(Application, application_id)
    if not app or app.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Application not found")

    statement = (
        select(ApplicationProfessor)
        .where(ApplicationProfessor.application_id == application_id)
        .where(ApplicationProfessor.user_id == current_user.id)
        .order_by(ApplicationProfessor.sort_order)
    )
    return db.exec(statement).all()


@router.post("/{application_id}/professors", response_model=ApplicationProfessorRead)
def create_professor(
    *,
    db: Session = Depends(get_session),
    application_id: int,
    professor_in: ApplicationProfessorCreate,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Add a professor to an application."""
    app = db.get(Application, application_id)
    if not app or app.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Application not found")

    professor = ApplicationProfessor.model_validate(professor_in)
    professor.application_id = application_id
    professor.user_id = current_user.id
    db.add(professor)
    db.commit()
    db.refresh(professor)
    return professor


@router.patch("/{application_id}/professors/{professor_id}", response_model=ApplicationProfessorRead)
def update_professor(
    *,
    db: Session = Depends(get_session),
    application_id: int,
    professor_id: int,
    update_data: ApplicationProfessorUpdate,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Update a professor linked to an application."""
    app = db.get(Application, application_id)
    if not app or app.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Application not found")

    professor = db.get(ApplicationProfessor, professor_id)
    if not professor or professor.application_id != application_id or professor.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Professor not found")

    update_dict = update_data.model_dump(exclude_unset=True)
    for key, value in update_dict.items():
        setattr(professor, key, value)

    db.add(professor)
    db.commit()
    db.refresh(professor)
    return professor


@router.delete("/{application_id}/professors/{professor_id}", response_model=dict)
def delete_professor(
    *,
    db: Session = Depends(get_session),
    application_id: int,
    professor_id: int,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Remove a professor from an application."""
    app = db.get(Application, application_id)
    if not app or app.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Application not found")

    professor = db.get(ApplicationProfessor, professor_id)
    if not professor or professor.application_id != application_id or professor.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Professor not found")

    db.delete(professor)
    db.commit()
    return {"message": "Professor removed successfully"}
