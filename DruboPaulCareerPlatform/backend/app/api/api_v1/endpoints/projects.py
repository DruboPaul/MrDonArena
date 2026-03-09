from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from datetime import datetime

from app.api import deps
from app.models.project import Project, ProjectCreate, ProjectUpdate, ProjectRead

router = APIRouter()

@router.get("/", response_model=List[ProjectRead])
def read_projects(
    skip: int = 0,
    limit: int = 100,
    session: Session = Depends(deps.get_session)
) -> Any:
    """
    Retrieve all projects.
    """
    statement = select(Project).offset(skip).limit(limit).order_by(Project.created_at.desc())
    return session.exec(statement).all()

@router.post("/", response_model=ProjectRead)
def create_project(
    *,
    session: Session = Depends(deps.get_session),
    project_in: ProjectCreate
) -> Any:
    """
    Create a new project.
    """
    project = Project.model_validate(project_in)
    session.add(project)
    session.commit()
    session.refresh(project)
    return project

@router.patch("/{id}", response_model=ProjectRead)
def update_project(
    *,
    session: Session = Depends(deps.get_session),
    id: int,
    project_in: ProjectUpdate
) -> Any:
    """
    Update a project by ID.
    """
    project = session.get(Project, id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
        
    update_data = project_in.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(project, key, value)
        
    project.updated_at = datetime.utcnow()
    
    session.add(project)
    session.commit()
    session.refresh(project)
    return project

@router.delete("/{id}")
def delete_project(
    *,
    session: Session = Depends(deps.get_session),
    id: int
) -> Any:
    """
    Delete a project by ID.
    """
    project = session.get(Project, id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
        
    session.delete(project)
    session.commit()
    return {"ok": True}
