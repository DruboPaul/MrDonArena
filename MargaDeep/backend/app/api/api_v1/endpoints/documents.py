from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from app.api import deps
from app.db.session import get_session
from app.models.models import Application, User
from app.models.document_checklist import (
    DocumentItem,
    DocumentItemCreate,
    DocumentItemUpdate,
    DocumentItemRead,
    DEFAULT_DOCUMENTS,
)
from datetime import datetime

router = APIRouter()


@router.get("/applications/{application_id}/documents", response_model=List[DocumentItemRead])
def get_application_documents(
    application_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Get all document checklist items for an application."""
    app = db.get(Application, application_id)
    if not app or app.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Application not found")

    docs = db.exec(
        select(DocumentItem)
        .where(DocumentItem.application_id == application_id)
        .order_by(DocumentItem.order)
    ).all()
    return docs


@router.post("/applications/{application_id}/documents/init", response_model=List[DocumentItemRead])
def init_default_documents(
    application_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Auto-attach default document checklist to an application."""
    app = db.get(Application, application_id)
    if not app or app.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Application not found")

    # Check if already initialized
    existing = db.exec(
        select(DocumentItem).where(DocumentItem.application_id == application_id)
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Documents already initialized")

    docs = []
    for i, name in enumerate(DEFAULT_DOCUMENTS):
        doc = DocumentItem(
            application_id=application_id,
            name=name,
            status="missing",
            is_default=True,
            order=i,
        )
        db.add(doc)
        docs.append(doc)

    db.commit()
    for doc in docs:
        db.refresh(doc)
    return docs


@router.post("/applications/{application_id}/documents", response_model=DocumentItemRead)
def add_custom_document(
    application_id: int,
    doc_in: DocumentItemCreate,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Add a custom document item to an application."""
    app = db.get(Application, application_id)
    if not app or app.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Application not found")

    # Get next order number
    max_order = db.exec(
        select(DocumentItem.order)
        .where(DocumentItem.application_id == application_id)
        .order_by(DocumentItem.order.desc())
    ).first()
    next_order = (max_order or 0) + 1

    doc = DocumentItem(
        application_id=application_id,
        name=doc_in.name,
        status=doc_in.status,
        cloud_link=doc_in.cloud_link,
        notes=doc_in.notes,
        is_default=False,
        order=next_order,
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)
    return doc


@router.put("/documents/{doc_id}", response_model=DocumentItemRead)
def update_document(
    doc_id: int,
    doc_in: DocumentItemUpdate,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Update a document item status or link."""
    doc = db.get(DocumentItem, doc_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    # Verify ownership through application
    app = db.get(Application, doc.application_id)
    if not app or app.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")

    update_data = doc_in.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(doc, key, value)
    doc.updated_at = datetime.utcnow()

    db.add(doc)
    db.commit()
    db.refresh(doc)
    return doc


@router.delete("/documents/{doc_id}")
def delete_document(
    doc_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Delete a custom document item."""
    doc = db.get(DocumentItem, doc_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    app = db.get(Application, doc.application_id)
    if not app or app.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")

    db.delete(doc)
    db.commit()
    return {"message": "Document deleted successfully"}


@router.get("/applications/{application_id}/completion")
def get_completion_percentage(
    application_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Calculate completion percentage for an application's documents."""
    app = db.get(Application, application_id)
    if not app or app.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Application not found")

    docs = db.exec(
        select(DocumentItem).where(DocumentItem.application_id == application_id)
    ).all()

    if not docs:
        return {"completion_pct": 0, "total": 0, "ready": 0}

    ready_count = sum(1 for d in docs if d.status == "ready")
    return {
        "completion_pct": round((ready_count / len(docs)) * 100),
        "total": len(docs),
        "ready": ready_count,
    }
