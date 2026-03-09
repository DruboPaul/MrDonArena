from typing import List, Optional
from datetime import date
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlmodel import Session, select
from app.db.session import get_session
from app.models.models import User, SpecialReminder
from app.api import deps
from app.services.email_bot import send_email
from app.services.whatsapp_bot import send_whatsapp_message
from app.services.telegram_bot import send_telegram_alert

router = APIRouter()

# --- Special Reminders CRUD ---

@router.get("/special-reminders", response_model=List[SpecialReminder])
def get_special_reminders(
    current_user: User = Depends(deps.get_current_user),
    db: Session = Depends(get_session)
):
    return db.exec(select(SpecialReminder).where(SpecialReminder.user_id == current_user.id)).all()

@router.post("/special-reminders", response_model=SpecialReminder)
def create_special_reminder(
    title: str,
    remind_date: date,
    note: Optional[str] = None,
    remind_time: Optional[str] = None,
    custom_message: Optional[str] = None,
    current_user: User = Depends(deps.get_current_user),
    db: Session = Depends(get_session)
):
    reminder = SpecialReminder(
        user_id=current_user.id,
        title=title,
        remind_date=remind_date,
        remind_time=remind_time,
        note=note,
        custom_message=custom_message,
        is_sent=False
    )
    db.add(reminder)
    db.commit()
    db.refresh(reminder)
    return reminder

@router.delete("/special-reminders/{id}")
def delete_special_reminder(
    id: int,
    current_user: User = Depends(deps.get_current_user),
    db: Session = Depends(get_session)
):
    reminder = db.get(SpecialReminder, id)
    if not reminder or reminder.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Reminder not found")
    
    db.delete(reminder)
    db.commit()
    return {"message": "Reminder deleted"}

# --- Test Notification Endpoint ---

@router.post("/test-notification")
async def send_test_notification(
    channel: str, # email, whatsapp, telegram
    background_tasks: BackgroundTasks,
    current_user: User = Depends(deps.get_current_user)
):
    """
    Trigger a test notification to verify settings.
    """
    message = f"🔔 This is a TEST notification from CareerTracker for {current_user.email}."
    
    if channel == "email":
        if not current_user.email:
            raise HTTPException(status_code=400, detail="No email configured")
        background_tasks.add_task(send_email, current_user.email, "🔔 CareerTracker Test", message)
        
    elif channel == "whatsapp":
        if not current_user.whatsapp_phone:
            raise HTTPException(status_code=400, detail="No WhatsApp number configured")
        background_tasks.add_task(send_whatsapp_message, current_user.whatsapp_phone, message)
        
    elif channel == "telegram":
        if not current_user.telegram_bot_token or not current_user.telegram_chat_id:
             raise HTTPException(status_code=400, detail="Telegram not configured")
        background_tasks.add_task(send_telegram_alert, current_user.id, message)
        
    else:
        raise HTTPException(status_code=400, detail="Invalid channel")
        
    return {"message": f"Test notification sent to {channel}"}
