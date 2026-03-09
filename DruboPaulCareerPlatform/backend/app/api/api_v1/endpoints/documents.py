from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from app.api import deps
from app.db.session import get_session
from app.models.models import Application, User
from app.models.job import Job
from app.models.document_checklist import (
    DocumentItem,
    DocumentItemCreate,
    DocumentItemUpdate,
    DocumentItemRead,
    DEFAULT_DOCUMENTS,
    JOB_DEFAULT_DOCUMENTS,
)
from datetime import datetime

router = APIRouter()


def verify_ownership(db: Session, current_user: User, application_id: Optional[int] = None, job_id: Optional[int] = None):
    """Verify that the user owns the application or job."""
    if application_id:
        app = db.get(Application, application_id)
        if not app or app.user_id != current_user.id:
            raise HTTPException(status_code=404, detail="Application not found")
        return app
    if job_id:
        job = db.get(Job, job_id)
        if not job or job.user_id != current_user.id:
            raise HTTPException(status_code=404, detail="Job not found")
        return job
    raise HTTPException(status_code=400, detail="Missing ID")


@router.get("/applications/{application_id}/documents", response_model=List[DocumentItemRead])
def get_application_documents(
    application_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Get all document checklist items for an application."""
    verify_ownership(db, current_user, application_id=application_id)
    docs = db.exec(
        select(DocumentItem)
        .where(DocumentItem.application_id == application_id)
        .order_by(DocumentItem.order)
    ).all()
    return docs


@router.post("/applications/{application_id}/documents/init", response_model=List[DocumentItemRead])
def init_application_documents(
    application_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Auto-attach default document checklist to an application."""
    verify_ownership(db, current_user, application_id=application_id)
    
    existing = db.exec(select(DocumentItem).where(DocumentItem.application_id == application_id)).first()
    if existing:
        raise HTTPException(status_code=400, detail="Documents already initialized")

    docs = []
    for i, name in enumerate(DEFAULT_DOCUMENTS):
        doc = DocumentItem(application_id=application_id, name=name, status="missing", is_default=True, order=i)
        db.add(doc)
        docs.append(doc)
    db.commit()
    for d in docs: db.refresh(d)
    return docs


@router.post("/applications/{application_id}/documents", response_model=DocumentItemRead)
def add_custom_application_document(
    application_id: int,
    doc_in: DocumentItemCreate,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    verify_ownership(db, current_user, application_id=application_id)
    max_order = db.exec(select(DocumentItem.order).where(DocumentItem.application_id == application_id).order_by(DocumentItem.order.desc())).first()
    doc = DocumentItem(application_id=application_id, name=doc_in.name, status=doc_in.status, cloud_link=doc_in.cloud_link, notes=doc_in.notes, is_default=False, order=(max_order or 0) + 1)
    db.add(doc)
    db.commit()
    db.refresh(doc)
    return doc


# --- Job Endpoints ---

@router.get("/jobs/{job_id}/documents", response_model=List[DocumentItemRead])
def get_job_documents(
    job_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    verify_ownership(db, current_user, job_id=job_id)
    docs = db.exec(select(DocumentItem).where(DocumentItem.job_id == job_id).order_by(DocumentItem.order)).all()
    return docs


@router.post("/jobs/{job_id}/documents/init", response_model=List[DocumentItemRead])
def init_job_documents(
    job_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    verify_ownership(db, current_user, job_id=job_id)
    existing = db.exec(select(DocumentItem).where(DocumentItem.job_id == job_id)).first()
    if existing:
        raise HTTPException(status_code=400, detail="Documents already initialized")
    
    docs = []
    for i, name in enumerate(JOB_DEFAULT_DOCUMENTS):
        doc = DocumentItem(job_id=job_id, name=name, status="missing", is_default=True, order=i)
        db.add(doc)
        docs.append(doc)
    db.commit()
    for d in docs: db.refresh(d)
    return docs


@router.post("/jobs/{job_id}/documents", response_model=DocumentItemRead)
def add_custom_job_document(
    job_id: int,
    doc_in: DocumentItemCreate,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    verify_ownership(db, current_user, job_id=job_id)
    max_order = db.exec(select(DocumentItem.order).where(DocumentItem.job_id == job_id).order_by(DocumentItem.order.desc())).first()
    doc = DocumentItem(job_id=job_id, name=doc_in.name, status=doc_in.status, cloud_link=doc_in.cloud_link, notes=doc_in.notes, is_default=False, order=(max_order or 0) + 1)
    db.add(doc)
    db.commit()
    db.refresh(doc)
    return doc


# --- Shared Endpoints ---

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

    # Verify ownership through either application or job
    verify_ownership(db, current_user, application_id=doc.application_id, job_id=doc.job_id)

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

    verify_ownership(db, current_user, application_id=doc.application_id, job_id=doc.job_id)

    db.delete(doc)
    db.commit()
    return {"message": "Document deleted successfully"}


@router.get("/applications/{application_id}/completion")
@router.get("/jobs/{job_id}/completion")
def get_completion_percentage(
    application_id: Optional[int] = None,
    job_id: Optional[int] = None,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Calculate completion percentage for documents."""
    verify_ownership(db, current_user, application_id=application_id, job_id=job_id)

    query = select(DocumentItem)
    if application_id:
        query = query.where(DocumentItem.application_id == application_id)
    else:
        query = query.where(DocumentItem.job_id == job_id)
    
    docs = db.exec(query).all()
    if not docs:
        return {"completion_pct": 0, "total": 0, "ready": 0}

    ready_count = sum(1 for d in docs if d.status == "ready")
    return {
        "completion_pct": round((ready_count / len(docs)) * 100),
        "total": len(docs),
        "ready": ready_count,
    }

