from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from app.api import deps
from app.db.session import get_session
from app.models.models import User
from app.models.global_documents import GlobalDocument, GlobalDocumentCreate, GlobalDocumentRead

router = APIRouter()

@router.post("/", response_model=GlobalDocumentRead)
def create_global_document(
    *,
    db: Session = Depends(get_session),
    doc_in: GlobalDocumentCreate,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Create a new global document link."""
    doc = GlobalDocument(**doc_in.dict(), user_id=current_user.id)
    db.add(doc)
    db.commit()
    db.refresh(doc)
    return doc

@router.get("/", response_model=List[GlobalDocumentRead])
def read_global_documents(
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Retrieve all global document links."""
    statement = select(GlobalDocument).where(GlobalDocument.user_id == current_user.id)
    return db.exec(statement).all()

@router.delete("/{id}")
def delete_global_document(
    id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Delete a global document link."""
    doc = db.get(GlobalDocument, id)
    if not doc or doc.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Document not found")
    db.delete(doc)
    db.commit()
    return {"message": "Document deleted successfully"}
