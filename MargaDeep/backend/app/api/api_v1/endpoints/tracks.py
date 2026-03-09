from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from typing import List, Any
from app.api import deps
from app.models.track import Track, TrackCreate, TrackRead
from app.models.models import User

router = APIRouter()

@router.get("/", response_model=List[TrackRead])
def read_tracks(
    db: Session = Depends(deps.get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Retrieve tracks belonging to the current user.
    """
    tracks = db.exec(select(Track).where(Track.user_id == current_user.id)).all()
    return tracks

@router.post("/", response_model=TrackRead)
def create_track(
    *,
    db: Session = Depends(deps.get_session),
    track_in: TrackCreate,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Create new track.
    """
    track = Track.model_validate(track_in)
    track.user_id = current_user.id
    db.add(track)
    db.commit()
    db.refresh(track)
    return track

@router.delete("/{track_id}", response_model=TrackRead)
def delete_track(
    *,
    db: Session = Depends(deps.get_session),
    track_id: int,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Delete a track.
    """
    track = db.get(Track, track_id)
    if not track or track.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Track not found")
    db.delete(track)
    db.commit()
    return track
