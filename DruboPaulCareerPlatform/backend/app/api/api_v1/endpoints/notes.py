from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from typing import List, Any
from datetime import datetime

from app.api import deps
from app.models.note import Note, NoteCreate, NoteRead

router = APIRouter()

@router.get("/", response_model=List[NoteRead])
def read_notes(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(deps.get_session),
) -> Any:
    """
    Retrieve notes.
    """
    notes = db.exec(select(Note).order_by(Note.updated_at.desc()).offset(skip).limit(limit)).all()
    return notes

@router.post("/", response_model=NoteRead)
def create_note(
    *,
    db: Session = Depends(deps.get_session),
    note_in: NoteCreate,
) -> Any:
    """
    Create new note.
    """
    note = Note.model_validate(note_in)
    db.add(note)
    db.commit()
    db.refresh(note)
    return note

@router.delete("/{note_id}", response_model=NoteRead)
def delete_note(
    *,
    db: Session = Depends(deps.get_session),
    note_id: int,
) -> Any:
    """
    Delete a note.
    """
    note = db.get(Note, note_id)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    db.delete(note)
    db.commit()
    return note
