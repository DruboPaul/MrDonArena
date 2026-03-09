from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from app.api import deps
from app.db.session import get_session
from app.models.models import Application, User
from app.models.job import Job
from app.models.document_draft import (
    DocumentDraft,
    DocumentDraftCreate,
    DocumentDraftUpdate,
    DocumentDraftRead,
    PHD_DRAFT_TYPES,
    JOB_DRAFT_TYPES,
)
from datetime import datetime

router = APIRouter()


# --- PhD Application Drafts ---

@router.get("/application/{application_id}", response_model=List[DocumentDraftRead])
def get_application_drafts(
    application_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Get all document drafts for a PhD application."""
    app = db.get(Application, application_id)
    if not app or app.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Application not found")

    drafts = db.exec(
        select(DocumentDraft)
        .where(DocumentDraft.application_id == application_id)
        .order_by(DocumentDraft.id)
    ).all()
    return drafts


@router.post("/application/{application_id}/init", response_model=List[DocumentDraftRead])
def init_application_drafts(
    application_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Initialize default PhD draft templates for an application."""
    app = db.get(Application, application_id)
    if not app or app.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Application not found")

    # Check if already initialized
    existing = db.exec(
        select(DocumentDraft).where(DocumentDraft.application_id == application_id)
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Drafts already initialized")

    drafts = []
    for dt in PHD_DRAFT_TYPES:
        draft = DocumentDraft(
            application_id=application_id,
            draft_type=dt["draft_type"],
            title=dt["title"],
            content="",
        )
        db.add(draft)
        drafts.append(draft)

    db.commit()
    for d in drafts:
        db.refresh(d)
    return drafts


# --- Job Drafts ---

@router.get("/job/{job_id}", response_model=List[DocumentDraftRead])
def get_job_drafts(
    job_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Get all document drafts for a job."""
    job = db.get(Job, job_id)
    if not job or job.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Job not found")

    drafts = db.exec(
        select(DocumentDraft)
        .where(DocumentDraft.job_id == job_id)
        .order_by(DocumentDraft.id)
    ).all()
    return drafts


@router.post("/job/{job_id}/init", response_model=List[DocumentDraftRead])
def init_job_drafts(
    job_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Initialize default Job draft templates for a job."""
    job = db.get(Job, job_id)
    if not job or job.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Job not found")

    # Check if already initialized
    existing = db.exec(
        select(DocumentDraft).where(DocumentDraft.job_id == job_id)
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Drafts already initialized")

    drafts = []
    for dt in JOB_DRAFT_TYPES:
        draft = DocumentDraft(
            job_id=job_id,
            draft_type=dt["draft_type"],
            title=dt["title"],
            content="",
        )
        db.add(draft)
        drafts.append(draft)

    db.commit()
    for d in drafts:
        db.refresh(d)
    return drafts


# --- General CRUD ---

@router.post("/", response_model=DocumentDraftRead)
def create_draft(
    draft_in: DocumentDraftCreate,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Create a new document draft."""
    # Verify ownership
    if draft_in.application_id:
        app = db.get(Application, draft_in.application_id)
        if not app or app.user_id != current_user.id:
            raise HTTPException(status_code=404, detail="Application not found")
    if draft_in.job_id:
        job = db.get(Job, draft_in.job_id)
        if not job or job.user_id != current_user.id:
            raise HTTPException(status_code=404, detail="Job not found")

    draft = DocumentDraft(
        application_id=draft_in.application_id,
        job_id=draft_in.job_id,
        draft_type=draft_in.draft_type,
        title=draft_in.title,
        content=draft_in.content,
    )
    db.add(draft)
    db.commit()
    db.refresh(draft)
    return draft


@router.put("/{draft_id}", response_model=DocumentDraftRead)
def update_draft(
    draft_id: int,
    draft_in: DocumentDraftUpdate,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Update a document draft's content."""
    draft = db.get(DocumentDraft, draft_id)
    if not draft:
        raise HTTPException(status_code=404, detail="Draft not found")

    # Verify ownership
    if draft.application_id:
        app = db.get(Application, draft.application_id)
        if not app or app.user_id != current_user.id:
            raise HTTPException(status_code=403, detail="Not authorized")
    if draft.job_id:
        job = db.get(Job, draft.job_id)
        if not job or job.user_id != current_user.id:
            raise HTTPException(status_code=403, detail="Not authorized")

    update_data = draft_in.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(draft, key, value)
    draft.updated_at = datetime.utcnow()

    db.add(draft)
    db.commit()
    db.refresh(draft)
    return draft


@router.delete("/{draft_id}")
def delete_draft(
    draft_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Delete a document draft."""
    draft = db.get(DocumentDraft, draft_id)
    if not draft:
        raise HTTPException(status_code=404, detail="Draft not found")

    # Verify ownership
    if draft.application_id:
        app = db.get(Application, draft.application_id)
        if not app or app.user_id != current_user.id:
            raise HTTPException(status_code=403, detail="Not authorized")
    if draft.job_id:
        job = db.get(Job, draft.job_id)
        if not job or job.user_id != current_user.id:
            raise HTTPException(status_code=403, detail="Not authorized")

    db.delete(draft)
    db.commit()
    return {"message": "Draft deleted"}
