from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from datetime import datetime

from app.api import deps
from app.db.session import get_session
from app.models.models import User
from app.models.project import Project, ProjectCreate, ProjectUpdate, ProjectRead

router = APIRouter()

@router.get("/", response_model=List[ProjectRead])
def read_projects(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user)
) -> Any:
    """
    Retrieve projects for the current user.
    """
    statement = (
        select(Project)
        .where(Project.user_id == current_user.id)
        .offset(skip)
        .limit(limit)
        .order_by(Project.created_at.desc())
    )
    return db.exec(statement).all()

@router.post("/", response_model=ProjectRead)
def create_project(
    *,
    db: Session = Depends(get_session),
    project_in: ProjectCreate,
    current_user: User = Depends(deps.get_current_user)
) -> Any:
    """
    Create a new project.
    """
    project = Project.model_validate(project_in)
    project.user_id = current_user.id
    db.add(project)
    db.commit()
    db.refresh(project)
    return project

@router.patch("/{id}", response_model=ProjectRead)
def update_project(
    *,
    db: Session = Depends(get_session),
    id: int,
    project_in: ProjectUpdate,
    current_user: User = Depends(deps.get_current_user)
) -> Any:
    """
    Update a project by ID.
    """
    project = db.get(Project, id)
    if not project or project.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Project not found")
        
    update_data = project_in.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(project, key, value)
        
    project.updated_at = datetime.utcnow()
    
    db.add(project)
    db.commit()
    db.refresh(project)
    return project

@router.delete("/{id}")
def delete_project(
    *,
    db: Session = Depends(get_session),
    id: int,
    current_user: User = Depends(deps.get_current_user)
) -> Any:
    """
    Delete a project by ID.
    """
    project = db.get(Project, id)
    if not project or project.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Project not found")
        
    db.delete(project)
    db.commit()
    return {"ok": True}
