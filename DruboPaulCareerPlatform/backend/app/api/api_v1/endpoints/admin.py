from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from app.api import deps
from app.db.session import get_session
from app.models.models import AdminSettings, User
from app.core.config import settings as app_settings
from pydantic import BaseModel

router = APIRouter()

@router.get("/settings", response_model=AdminSettings)
def get_admin_settings(
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_admin_user),
):
    """
    Get current admin settings.
    """
    settings = db.exec(select(AdminSettings)).first()
    if not settings:
        settings = AdminSettings()
        db.add(settings)
        db.commit()
        db.refresh(settings)
    return settings

@router.put("/settings", response_model=AdminSettings)
def update_admin_settings(
    *,
    db: Session = Depends(get_session),
    settings_in: AdminSettings,
    current_user: User = Depends(deps.get_current_admin_user),
):
    """
    Update admin settings.
    """
    db_settings = db.exec(select(AdminSettings)).first()
    if not db_settings:
        db_settings = AdminSettings()
        db.add(db_settings)
        db.commit()
    
    settings_data = settings_in.dict(exclude_unset=True)
    for key, value in settings_data.items():
        setattr(db_settings, key, value)
        
    db.add(db_settings)
    db.commit()
    db.refresh(db_settings)
    return db_settings

@router.get("/stats/storage", response_model=dict)
def get_storage_stats(
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_admin_user),
):
    """
    Get storage usage statistics (DB size + entity counts).
    """
    import os
    
    db_path = "drubo_career.db"
    total_size = 0
    formatted_size = "0 B"
    
    if os.path.exists(db_path):
        total_size = os.path.getsize(db_path)
        total_size_bytes = total_size
        for unit in ['B', 'KB', 'MB', 'GB']:
            if total_size < 1024:
                formatted_size = f"{total_size:.2f} {unit}"
                break
            total_size /= 1024
    else:
        total_size_bytes = 0

    from app.models.academic import University
    from app.models.job import Job
    from app.models.models import Application
    from app.models.note import Note
    
    uni_count = db.exec(select(University)).all()
    job_count = db.exec(select(Job)).all()
    app_count = db.exec(select(Application)).all()
    note_count = db.exec(select(Note)).all()
    
    return {
        "total_size_bytes": total_size_bytes,
        "formatted_size": formatted_size,
        "breakdown": {
            "Universities": len(uni_count),
            "Jobs": len(job_count),
            "Applications": len(app_count),
            "Notes": len(note_count)
        }
    }
