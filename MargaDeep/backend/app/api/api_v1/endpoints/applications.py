from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from app.api import deps
from app.db.session import get_session
from app.models.models import Application, User, ApplicationBase
from app.api.deps_subscriptions import check_subscription_limit
from app.models.document_checklist import DocumentItem, DEFAULT_DOCUMENTS

router = APIRouter()

@router.post("/", response_model=Application)
def create_application(
    *,
    db: Session = Depends(get_session),
    application_in: ApplicationBase,
    current_user: User = Depends(deps.get_current_user),
    _limit_check: bool = Depends(check_subscription_limit)
) -> Any:
    """
    Create new application with plan limit enforcement.
    Auto-inits documents for PhD category.
    """
    application = Application.model_validate(application_in)
    application.user_id = current_user.id
    db.add(application)
    
    # PHASE 5B FIX: Re-verify limit inside the function to minimize race condition window
    check_subscription_limit(current_user, db)
    
    db.commit()
    db.refresh(application)

    # Auto-initialize checklist for PhD applications
    if application.category == "PhD":
        for i, name in enumerate(DEFAULT_DOCUMENTS):
            doc = DocumentItem(
                application_id=application.id,
                name=name,
                status="missing",
                is_default=True,
                order=i
            )
            db.add(doc)
        db.commit()

    return application

@router.get("/", response_model=List[Application])
def read_applications(
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
    category: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
) -> Any:
    """
    Retrieve applications.
    """
    statement = select(Application).where(Application.user_id == current_user.id)
    if category:
        statement = statement.where(Application.category == category)
    statement = statement.order_by(Application.sort_order).offset(skip).limit(limit)
    applications = db.exec(statement).all()
    return applications

@router.get("/{id}", response_model=Application)
def read_application(
    *,
    db: Session = Depends(get_session),
    id: int,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Get application by ID.
    """
    application = db.get(Application, id)
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    if application.user_id != current_user.id:
        raise HTTPException(status_code=400, detail="Not enough permissions")
    return application

@router.put("/{id}", response_model=Application)
def update_application(
    *,
    db: Session = Depends(get_session),
    id: int,
    application_in: ApplicationBase,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Update an application.
    """
    application = db.get(Application, id)
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    if application.user_id != current_user.id:
        raise HTTPException(status_code=400, detail="Not enough permissions")
    
    update_data = application_in.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(application, key, value)
    
    db.add(application)
    db.commit()
    db.refresh(application)
    return application

@router.patch("/{id}", response_model=Application)
def patch_application(
    *,
    db: Session = Depends(get_session),
    id: int,
    update_data: dict,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Partially update an application.
    """
    application = db.get(Application, id)
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    if application.user_id != current_user.id:
        raise HTTPException(status_code=400, detail="Not enough permissions")
    
    # Allowed fields to be patched
    allowed_fields = {"title", "category", "country", "deadline", "status", "priority", "completion_pct", "funding_info", "ai_fit_score", "description", "interview_date", "supervisor_id", "sop_draft", "cover_letter_draft", "eoi_draft", "lor_draft", "sort_order", "role", "source_link", "application_type", "phd_topic", "email_deadline", "funding_amount", "professor_name", "application_link", "reminders_enabled", "reminder_days"}
    
    for key, value in update_data.items():
        if key in allowed_fields:
            if value == "": # Convert empty strings to None for date/int fields if necessary
                value = None
            setattr(application, key, value)
    
    db.add(application)
    db.commit()
    db.refresh(application)
    return application

@router.delete("/{id}", response_model=dict)
def delete_application(
    *,
    db: Session = Depends(get_session),
    id: int,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Delete an application.
    """
    application = db.get(Application, id)
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    if application.user_id != current_user.id:
        raise HTTPException(status_code=400, detail="Not enough permissions")
    
    db.delete(application)
    db.commit()
    return {"message": "Application deleted successfully"}

@router.patch("/reorder/bulk", response_model=dict)
def reorder_applications(
    *,
    db: Session = Depends(get_session),
    items: List[dict],
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Bulk update sort_order for applications (drag & drop).
    Expects: [{"id": 1, "sort_order": 0}, {"id": 2, "sort_order": 1}, ...]
    """
    for item in items:
        app = db.get(Application, item["id"])
        if app and app.user_id == current_user.id:
            app.sort_order = item["sort_order"]
            db.add(app)
    db.commit()
    return {"message": f"Reordered {len(items)} applications"}
