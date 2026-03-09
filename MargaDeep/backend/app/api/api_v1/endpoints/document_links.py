from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from app.api import deps
from app.db.session import get_session
from app.models.models import User
from app.models.document_link import DocumentLink, DocumentLinkCreate, DocumentLinkRead

router = APIRouter()

@router.post("/", response_model=DocumentLinkRead)
def create_document_link(
    *,
    db: Session = Depends(get_session),
    document_link_in: DocumentLinkCreate,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Create a new document link."""
    doc = DocumentLink(**document_link_in.dict(), user_id=current_user.id)
    db.add(doc)
    db.commit()
    db.refresh(doc)
    return doc

@router.get("/", response_model=List[DocumentLinkRead])
def read_document_links(
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Retrieve all document links for the current user."""
    statement = select(DocumentLink).where(DocumentLink.user_id == current_user.id)
    return db.exec(statement).all()

@router.delete("/{id}")
def delete_document_link(
    id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Delete a document link."""
    doc = db.get(DocumentLink, id)
    if not doc or doc.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Document link not found")
    db.delete(doc)
    db.commit()
    return {"message": "Document link deleted successfully"}
