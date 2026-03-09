from typing import Optional, List, Dict
from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, status, Body
from fastapi.security import OAuth2PasswordRequestForm
from sqlmodel import Session, select
from app.db.session import get_session
from app.models.models import User
from app.core import security
from app.core.config import settings
from app.api import deps
from app.models.models import SecurityAuditLog
import re

router = APIRouter()

@router.post("/login/access-token")
def login_access_token(
    db: Session = Depends(get_session),
    form_data: OAuth2PasswordRequestForm = Depends()
):
    email = form_data.username.lower().strip()
    user = db.exec(select(User).where(User.email == email)).first()
    if not user or not security.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    return {
        "access_token": security.create_access_token(
            user.id, expires_delta=access_token_expires
        ),
        "token_type": "bearer",
        "is_admin": user.is_admin,
        "role": user.role
    }

@router.get("/users/me", response_model=dict)
def read_users_me(
    current_user: User = Depends(deps.get_current_user),
):
    """
    Get current user.
    """
    return {
        "id": current_user.id,
        "email": current_user.email,
        "is_admin": current_user.is_admin,
        "role": current_user.role,
        
        # Alert Settings
        "telegram_bot_token": current_user.telegram_bot_token,
        "telegram_chat_id": current_user.telegram_chat_id,
        "alert_interval": current_user.alert_interval,
        "reminders_enabled": current_user.reminders_enabled,
        "alert_email": current_user.alert_email,
        "resend_api_key": current_user.resend_api_key,
        "email_configs": current_user.email_configs or [],
        "max_daily_alerts": current_user.max_daily_alerts,
        "email_alert_template": current_user.email_alert_template,
        "telegram_alert_template": current_user.telegram_alert_template,
    }

@router.put("/update-alerts", response_model=dict)
def update_alert_settings(
    telegram_bot_token: str = None,
    telegram_chat_id: str = None,
    alert_interval: str = None,
    reminders_enabled: bool = None,
    
    # Notification Channel Preferences
    email_notifications: bool = None,
    telegram_notifications: bool = None,
    reminder_days: str = None,
    alert_email: str = None,
    resend_api_key: str = None,
    email_configs: List[Dict[str, str]] = Body(None),
    max_daily_alerts: int = None,
    email_alert_template: str = Body(None),
    telegram_alert_template: str = Body(None),
    
    current_user: User = Depends(deps.get_current_user),
    db: Session = Depends(get_session)
):
    """
    Update alert preferences. 
    """
    if telegram_bot_token is not None:
        token_pattern = r"^\d{8,10}:[A-Za-z0-9_-]{35}$"
        if telegram_bot_token and not re.match(token_pattern, telegram_bot_token):
             raise HTTPException(
                status_code=400,
                detail="Invalid Telegram Bot Token format."
            )
        current_user.telegram_bot_token = telegram_bot_token

    if telegram_chat_id is not None:
        chat_id_pattern = r"^-?\d{5,15}$"
        if telegram_chat_id and not re.match(chat_id_pattern, telegram_chat_id):
             raise HTTPException(
                status_code=400,
                detail="Invalid Telegram Chat ID format."
            )
        current_user.telegram_chat_id = telegram_chat_id

    if alert_interval is not None:
        current_user.alert_interval = alert_interval
    if reminders_enabled is not None:
        current_user.reminders_enabled = reminders_enabled
        
    if email_notifications is not None:
        current_user.email_notifications = email_notifications
    if telegram_notifications is not None:
        current_user.telegram_notifications = telegram_notifications
        
        
    if reminder_days is not None:
        parts = [p.strip() for p in reminder_days.split(",") if p.strip()]
        if not all(p.isdigit() for p in parts):
            raise HTTPException(status_code=400, detail="Reminder days must be comma-separated numbers (e.g. '7,3,1')")
        current_user.reminder_days = reminder_days
        
    if alert_email is not None:
        current_user.alert_email = alert_email.strip().lower() if alert_email else None
        
    if resend_api_key is not None:
        current_user.resend_api_key = resend_api_key.strip() if resend_api_key else None
        
    if email_configs is not None:
        current_user.email_configs = email_configs
    
    if max_daily_alerts is not None:
        current_user.max_daily_alerts = max_daily_alerts
    if email_alert_template is not None:
        current_user.email_alert_template = email_alert_template
    if telegram_alert_template is not None:
        current_user.telegram_alert_template = telegram_alert_template
        
    db.add(current_user)
    db.commit()
    return {"message": "Alert settings updated successfully"}

@router.put("/change-password", response_model=dict)
def change_password(
    current_password: str,
    new_password: str,
    current_user: User = Depends(deps.get_current_user),
    db: Session = Depends(get_session)
):
    """
    Change admin password.
    """
    if not security.verify_password(current_password, current_user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect current password")
    
    if len(new_password) < 8:
        raise HTTPException(status_code=400, detail="Password must be at least 8 characters")
    
    current_user.hashed_password = security.get_password_hash(new_password)
    db.add(current_user)
    
    audit = SecurityAuditLog(user_id=current_user.id, action="Password Changed")
    db.add(audit)
    
    db.commit()
    return {"message": "Password updated successfully"}
