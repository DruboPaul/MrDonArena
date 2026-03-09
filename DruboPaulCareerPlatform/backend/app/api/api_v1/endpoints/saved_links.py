from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from app.api import deps
from app.db.session import get_session
from app.models.models import User
from app.models.saved_links import SavedLink, SavedLinkCreate, SavedLinkRead

router = APIRouter()

@router.post("/", response_model=SavedLinkRead)
def create_saved_link(
    *,
    db: Session = Depends(get_session),
    link_in: SavedLinkCreate,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Create a new saved link."""
    link = SavedLink(**link_in.dict(), user_id=current_user.id)
    db.add(link)
    db.commit()
    db.refresh(link)
    return link

@router.get("/", response_model=List[SavedLinkRead])
def read_saved_links(
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
    category: str = None,
) -> Any:
    """Retrieve saved links."""
    statement = select(SavedLink).where(SavedLink.user_id == current_user.id)
    if category:
        statement = statement.where(SavedLink.category == category)
    return db.exec(statement).all()

@router.delete("/{id}")
def delete_saved_link(
    id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Delete a saved link."""
    link = db.get(SavedLink, id)
    if not link or link.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Link not found")
    db.delete(link)
    db.commit()
    return {"message": "Link deleted successfully"}
