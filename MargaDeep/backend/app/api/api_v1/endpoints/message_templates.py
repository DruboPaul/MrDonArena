from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from app.api import deps
from app.db.session import get_session
from app.models.models import User
from app.models.message_template import (
    MessageTemplate,
    MessageTemplateCreate,
    MessageTemplateUpdate,
    MessageTemplateRead,
    DEFAULT_TEMPLATES,
)
from datetime import datetime

router = APIRouter()


@router.get("/", response_model=List[MessageTemplateRead])
def get_templates(
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Get all message templates for current user. Auto-creates defaults if none exist."""
    templates = db.exec(
        select(MessageTemplate).where(MessageTemplate.user_id == current_user.id)
    ).all()

    # Auto-create defaults if user has no templates
    if not templates:
        templates = []
        for category, tpl in DEFAULT_TEMPLATES.items():
            template = MessageTemplate(
                user_id=current_user.id,
                category=category,
                subject=tpl["subject"],
                body=tpl["body"],
                is_default=True,
            )
            db.add(template)
            templates.append(template)
        db.commit()
        for t in templates:
            db.refresh(t)

    return templates


@router.post("/", response_model=MessageTemplateRead)
def create_template(
    template_in: MessageTemplateCreate,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Create a new message template."""
    template = MessageTemplate(
        user_id=current_user.id,
        category=template_in.category,
        subject=template_in.subject,
        body=template_in.body,
        is_default=False,
    )
    db.add(template)
    db.commit()
    db.refresh(template)
    return template


@router.put("/{template_id}", response_model=MessageTemplateRead)
def update_template(
    template_id: int,
    template_in: MessageTemplateUpdate,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Update a message template."""
    template = db.get(MessageTemplate, template_id)
    if not template or template.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Template not found")

    update_data = template_in.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(template, key, value)
    template.is_default = False
    template.updated_at = datetime.utcnow()

    db.add(template)
    db.commit()
    db.refresh(template)
    return template


@router.delete("/{template_id}")
def delete_template(
    template_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Delete a message template."""
    template = db.get(MessageTemplate, template_id)
    if not template or template.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Template not found")

    db.delete(template)
    db.commit()
    return {"message": "Template deleted"}


@router.post("/reset-defaults")
def reset_defaults(
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Reset all templates to system defaults."""
    # Delete existing
    existing = db.exec(
        select(MessageTemplate).where(MessageTemplate.user_id == current_user.id)
    ).all()
    for t in existing:
        db.delete(t)

    # Create defaults
    templates = []
    for category, tpl in DEFAULT_TEMPLATES.items():
        template = MessageTemplate(
            user_id=current_user.id,
            category=category,
            subject=tpl["subject"],
            body=tpl["body"],
            is_default=True,
        )
        db.add(template)
        templates.append(template)

    db.commit()
    for t in templates:
        db.refresh(t)
    return templates
