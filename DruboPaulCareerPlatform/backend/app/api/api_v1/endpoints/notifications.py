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
    current_user: User = Depends(deps.get_current_user),
    db: Session = Depends(get_session)
):
    reminder = SpecialReminder(
        user_id=current_user.id,
        title=title,
        remind_date=remind_date,
        note=note,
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
    message = "🔔 This is a TEST notification from your CareerTracker platform."
    
    if channel == "email":
        # 1. Primary config (Legacy support)
        target_email = current_user.alert_email or current_user.email
        if target_email:
            await send_email(target_email, "🔔 CareerTracker Test", message, api_key=current_user.resend_api_key)
            
        # 2. Additonal configs
        if current_user.email_configs:
            for config in current_user.email_configs:
                ext_email = config.get("email")
                ext_key = config.get("api_key")
                if ext_email:
                    await send_email(ext_email, "🔔 CareerTracker Test (Multi)", message, api_key=ext_key)
        
    elif channel == "telegram":
        if not current_user.telegram_bot_token or not current_user.telegram_chat_id:
             raise HTTPException(status_code=400, detail="Telegram not configured")
        background_tasks.add_task(send_telegram_alert, current_user.id, message)
        
    else:
        raise HTTPException(status_code=400, detail="Invalid channel")
        
    return {"message": f"Test notification sent to {channel}"}
