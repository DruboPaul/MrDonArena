from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from app.api import deps
from app.db.session import get_session
from app.models.models import User
from app.models.supervisor import (
    Supervisor,
    SupervisorCreate,
    SupervisorUpdate,
    SupervisorRead,
)
from datetime import datetime, date

router = APIRouter()


@router.get("/", response_model=List[SupervisorRead])
def list_supervisors(
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """List all supervisors for the current user."""
    supervisors = db.exec(
        select(Supervisor)
        .where(Supervisor.user_id == current_user.id)
        .order_by(Supervisor.created_at.desc())
    ).all()
    
    # Enrich with follow-up flag
    result = []
    today = date.today()
    for sup in supervisors:
        data = SupervisorRead.model_validate(sup)
        result.append(data)
    
    return result


@router.get("/follow-ups")
def get_follow_up_supervisors(
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Get supervisors that need follow-up (due date past or today)."""
    today = date.today()
    supervisors = db.exec(
        select(Supervisor)
        .where(
            Supervisor.user_id == current_user.id,
            Supervisor.follow_up_due_date <= today,
            Supervisor.response_sentiment != "Positive",
        )
    ).all()
    
    return [
        {
            "id": s.id,
            "name": s.name,
            "university": s.university,
            "email": s.email,
            "follow_up_due_date": s.follow_up_due_date.isoformat() if s.follow_up_due_date else None,
            "response_sentiment": s.response_sentiment,
            "days_overdue": (today - s.follow_up_due_date).days if s.follow_up_due_date else 0,
        }
        for s in supervisors
    ]


@router.post("/", response_model=SupervisorRead)
def create_supervisor(
    supervisor_in: SupervisorCreate,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Create a new supervisor entry."""
    # Fix: Inject user_id before validation
    sup_data = supervisor_in.model_dump()
    sup_data["user_id"] = current_user.id
    supervisor = Supervisor.model_validate(sup_data)
    db.add(supervisor)
    db.commit()
    db.refresh(supervisor)
    return supervisor


@router.put("/{supervisor_id}", response_model=SupervisorRead)
def update_supervisor(
    supervisor_id: int,
    supervisor_in: SupervisorUpdate,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Update a supervisor entry."""
    sup = db.get(Supervisor, supervisor_id)
    if not sup:
        raise HTTPException(status_code=404, detail="Supervisor not found")
    if sup.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    update_data = supervisor_in.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(sup, key, value)
    sup.updated_at = datetime.utcnow()
    
    db.add(sup)
    db.commit()
    db.refresh(sup)
    return sup


@router.delete("/{supervisor_id}")
def delete_supervisor(
    supervisor_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Delete a supervisor entry."""
    sup = db.get(Supervisor, supervisor_id)
    if not sup:
        raise HTTPException(status_code=404, detail="Supervisor not found")
    if sup.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    db.delete(sup)
    db.commit()
    return {"message": "Supervisor deleted successfully"}


@router.get("/stats")
def supervisor_stats(
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Get supervisor CRM stats."""
    today = date.today()
    supervisors = db.exec(
        select(Supervisor).where(Supervisor.user_id == current_user.id)
    ).all()
    
    total = len(supervisors)
    positive = sum(1 for s in supervisors if s.response_sentiment == "Positive")
    awaiting = sum(1 for s in supervisors if s.response_sentiment == "No Response")
    follow_ups_due = sum(
        1 for s in supervisors
        if s.follow_up_due_date and s.follow_up_due_date <= today
        and s.response_sentiment != "Positive"
    )
    
    return {
        "total": total,
        "positive_responses": positive,
        "awaiting_response": awaiting,
        "follow_ups_due": follow_ups_due,
    }
