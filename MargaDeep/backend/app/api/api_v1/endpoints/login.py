from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlmodel import Session, select
from app.db.session import get_session
from app.models.models import User
from app.core import security
from app.core.config import settings
from app.api import deps
from app.models.models import SecurityAuditLog

router = APIRouter()

@router.post("/signup", response_model=dict)
def signup(email: str, password: str, role: str = "General", db: Session = Depends(get_session)):
    user = db.exec(select(User).where(User.email == email)).first()
    if user:
        raise HTTPException(
            status_code=400,
            detail="User already exists",
        )
    hashed_password = security.get_password_hash(password)
    new_user = User(email=email, hashed_password=hashed_password, role=role)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return {"message": "User created successfully"}

@router.post("/login/access-token")
def login_access_token(
    db: Session = Depends(get_session),
    form_data: OAuth2PasswordRequestForm = Depends()
):
    user = db.exec(select(User).where(User.email == form_data.username)).first()
    if not user or not security.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Verify account is active (Approved by admin)
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account pending approval. Please contact the administrator.",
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
        "tier": current_user.tier,
        "role": current_user.role,
        "subscription_end": current_user.subscription_end,
        
        # Alert Settings
        "telegram_bot_token": current_user.telegram_bot_token,
        "telegram_chat_id": current_user.telegram_chat_id,
        "alert_interval": current_user.alert_interval,
        "reminders_enabled": current_user.reminders_enabled
    }

@router.post("/password-recovery/{email}", response_model=dict)
async def recover_password(email: str, db: Session = Depends(get_session)):
    user = db.exec(select(User).where(User.email == email)).first()
    if not user:
        raise HTTPException(
            status_code=404,
            detail="The user with this username does not exist in the system.",
        )
    password_reset_token = security.create_password_reset_token(email=email)
    
    # Send recovery email (uses SMTP if configured, otherwise mock prints)
    from app.services.email_bot import send_email
    reset_link = f"{settings.FRONTEND_URL}/reset-password?token={password_reset_token}"
    body = (
        f"Hello {email},\n\n"
        f"You requested a password reset for your CareerNav account.\n\n"
        f"Click the link below to reset your password:\n{reset_link}\n\n"
        f"If you did not request this, please ignore this email.\n\n"
        f"— The CareerNav Team"
    )
    await send_email(email, "🔐 CareerNav Password Reset", body)
    
    # Also print to console for dev convenience
    print(f"\n\n[EMAIL MOCK] Password Reset Token for {email}:\n{password_reset_token}\n\n")
    
    return {"message": "Password recovery email sent"}

@router.post("/reset-password/", response_model=dict)
def reset_password(token: str, new_password: str, db: Session = Depends(get_session)):
    email = security.verify_token(token)
    if not email:
        raise HTTPException(status_code=400, detail="Invalid token")
    
    user = db.exec(select(User).where(User.email == email)).first()
    if not user:
        raise HTTPException(
            status_code=404,
            detail="The user with this username does not exist in the system.",
        )
    
    hashed_password = security.get_password_hash(new_password)
    user.hashed_password = hashed_password
    db.add(user)
    
    # Log sensitive action
    audit = SecurityAuditLog(user_id=user.id, action="Password Reset Success")
    db.add(audit)
    
    db.commit()
    return {"message": "Password updated successfully"}

@router.put("/update-alerts", response_model=dict)
def update_alert_settings(
    telegram_bot_token: str = None,
    telegram_chat_id: str = None,
    alert_interval: str = None,
    reminders_enabled: bool = None,
    
    # New Fields
    email_notifications: bool = None,
    whatsapp_notifications: bool = None,
    telegram_notifications: bool = None,
    whatsapp_phone: str = None,
    reminder_days: str = None,
    
    current_user: User = Depends(deps.get_current_user),
    db: Session = Depends(get_session)
):
    """
    Update user alert preferences. 
    """
    if telegram_bot_token is not None:
        # Validate Token Format
        import re
        token_pattern = r"^\d{8,10}:[A-Za-z0-9_-]{35}$"
        if telegram_bot_token and not re.match(token_pattern, telegram_bot_token):
             raise HTTPException(
                status_code=400,
                detail="Invalid Telegram Bot Token format."
            )
        current_user.telegram_bot_token = telegram_bot_token

    if telegram_chat_id is not None:
        # Validate Chat ID
        chat_id_pattern = r"^-?\d{5,15}$"
        if telegram_chat_id and not re.match(chat_id_pattern, telegram_chat_id):
             raise HTTPException(
                status_code=400,
                detail="Invalid Telegram Chat ID format."
            )
        current_user.telegram_chat_id = telegram_chat_id

    # Update Standard Fields
    if alert_interval is not None:
        current_user.alert_interval = alert_interval
    if reminders_enabled is not None:
        current_user.reminders_enabled = reminders_enabled
        
    # Update New Notification Fields
    if email_notifications is not None:
        current_user.email_notifications = email_notifications
    if whatsapp_notifications is not None:
        current_user.whatsapp_notifications = whatsapp_notifications
    if telegram_notifications is not None:
        current_user.telegram_notifications = telegram_notifications
        
    if whatsapp_phone is not None:
        # Basic validation for E.164 (e.g. +88017...)
        if whatsapp_phone and not whatsapp_phone.startswith("+"):
             raise HTTPException(status_code=400, detail="Phone number must start with + (E.164 format)")
        current_user.whatsapp_phone = whatsapp_phone
        
    if reminder_days is not None:
        # Validate comma separated integers
        parts = [p.strip() for p in reminder_days.split(",") if p.strip()]
        if not all(p.isdigit() for p in parts):
            raise HTTPException(status_code=400, detail="Reminder days must be comma-separated numbers (e.g. '7,3,1')")
        current_user.reminder_days = reminder_days
        
    db.add(current_user)
    db.commit()
    return {"message": "Alert settings updated successfully"}

@router.post("/deactivate", response_model=dict)
def deactivate_account(
    current_user: User = Depends(deps.get_current_user),
    db: Session = Depends(get_session)
):
    """
    Soft delete user account. Account can be reactivated by logging in.
    """
    current_user.is_active = False
    db.add(current_user)
    db.commit()
    return {"message": "Account deactivated successfully. Log in anytime to reactivate."}

@router.delete("/delete", response_model=dict)
def delete_account(
    current_user: User = Depends(deps.get_current_user),
    db: Session = Depends(get_session)
):
    """
    Hard delete user account and all associated data via SQL Cascade.
    """
    # Create Audit Entry before deletion (PII scrubbing)
    audit = SecurityAuditLog(user_id=current_user.id, action="Account Deleted")
    db.add(audit)
    
    db.delete(current_user)
    db.commit()
    return {"message": "Account and all data permanently deleted."}
