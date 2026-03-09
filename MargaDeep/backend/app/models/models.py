from __future__ import annotations
from datetime import datetime, date
from typing import Optional, List, Dict
from sqlmodel import SQLModel, Field, Relationship, Column, JSON, ForeignKey, Integer
from sqlalchemy.orm import relationship

class UserBase(SQLModel):
    email: str = Field(unique=True, index=True)
    is_admin: bool = Field(default=False)
    tier: str = Field(default="Standard")  # "Standard", "Premium", "Elite"
    role: str = Field(default="General")  # User's academic/professional stage
    # Valid roles: Undergrad, Masters, PhD_Applicant, PhD_Student, PostDoc, 
    # Researcher, Lecturer, Professor, Admin_Professional, General, Batch_Admin
    subscription_end: Optional[datetime] = None
    token_balance: int = Field(default=0)  # Tokens for data sharing
    telegram_chat_id: Optional[str] = None
    reminders_enabled: bool = Field(default=True)
    custom_reminder_days: int = Field(default=3) # Default for Premium/Elite
    is_active: bool = Field(default=False) # Inactive by default for manual approval
    
    # User-Managed Alert Settings
    telegram_bot_token: Optional[str] = None
    alert_interval: str = Field(default="daily") # daily, weekly, monthly, yearly
    last_alert_sent: Optional[datetime] = None
    
    # Notification Channel Preferences
    email_notifications: bool = Field(default=True)
    whatsapp_notifications: bool = Field(default=False)
    telegram_notifications: bool = Field(default=False)
    
    # WhatsApp Config (E.164 format e.g. +880...)
    whatsapp_phone: Optional[str] = None
    
    # Custom Reminder Schedule (days before deadline)
    # Default: 7 days, 3 days, 1 day, 0 days (On Deadline)
    reminder_days: str = Field(default="7,3,1,0")

    # JSON field to store specific alert preferences
    # e.g., {"deadline": true, "status": false, "new_job": true}
    alert_preferences: Dict[str, bool] = Field(default={}, sa_column=Column(JSON))

    # Alert categories: which types of deadlines generate alerts
    # e.g., {"phd": true, "job": true, "project": false}
    alert_categories: Dict[str, bool] = Field(
        default={"phd": True, "job": True, "project": True},
        sa_column=Column(JSON)
    )

class SubscriptionPlan(SQLModel, table=True):
    name: str = Field(primary_key=True) # "Standard", "Premium", "Elite"
    max_applications: int = Field(default=5) # 5, 10, -1 (unlimited)
    daily_alert_limit: int = Field(default=1)
    has_telegram_alerts: bool = Field(default=False)
    has_ai_insights: bool = Field(default=False)
    price_bdt: int = Field(default=0)

class User(UserBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    hashed_password: str
    
    applications: List["Application"] = Relationship(sa_relationship=relationship("Application", back_populates="user"))
    tracks: List["Track"] = Relationship(sa_relationship=relationship("Track", back_populates="user"))
    notes: List["Note"] = Relationship(sa_relationship=relationship("Note", back_populates="user"))
    owned_batches: List["Batch"] = Relationship(sa_relationship=relationship("Batch", back_populates="owner"))

class AdminSettings(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    # Global Limits for Free Tier
    free_max_fields: int = Field(default=5)
    free_max_tracks: int = Field(default=3)
    
    # Pro Tier Settings
    pro_price: float = Field(default=9.99)
    pro_max_fields: int = Field(default=20)
    pro_max_tracks: int = Field(default=10)
    
    # Elite Tier Settings
    elite_price: float = Field(default=29.99)
    elite_max_fields: int = Field(default=100)
    elite_max_tracks: int = Field(default=50)
    
    # Telegram Alert Settings
    free_reminder_window: int = Field(default=2) # Max days before deadline for free
    pro_reminder_window: int = Field(default=7)  # Max days before deadline for pro
    free_summary_freq: str = Field(default="monthly")
    pro_summary_freq: str = Field(default="weekly")
    
    # Token Economy Settings
    default_share_token_cost: int = Field(default=1) # Tokens per share
    free_monthly_shares: int = Field(default=2) # Free shares for Standard users
    
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class ApplicationBase(SQLModel):
    category: str  # "PhD", "MSc", "Govt", "Private_National", "Private_Intl"
    title: str
    role: Optional[str] = None
    source_link: Optional[str] = None
    status: str = "Applied"
    deadline: Optional[str] = None
    description: Optional[str] = None
    feedback: Optional[str] = None
    priority: str = Field(default="Medium")  # High, Medium, Low
    funding_info: Optional[str] = None
    interview_date: Optional[str] = None
    ai_fit_score: Optional[int] = None  # 0-100

class Application(ApplicationBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(sa_column=Column(Integer, ForeignKey("user.id", ondelete="CASCADE")))
    track_id: Optional[int] = Field(default=None, sa_column=Column(Integer, ForeignKey("track.id", ondelete="CASCADE")))
    university_id: Optional[int] = Field(default=None, sa_column=Column(Integer, ForeignKey("university.id", ondelete="SET NULL")))
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    user: User = Relationship(sa_relationship=relationship("User", back_populates="applications"))
    track: Optional["Track"] = Relationship(sa_relationship=relationship("Track", back_populates="applications"))

class SecurityAuditLog(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(index=True)
    action: str  # \"Account Deleted\", \"Password Reset\", \"Auth Token Issued\"
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    ip_address: Optional[str] = None

# Token Economy Models
class TokenPackage(SQLModel, table=True):
    """Admin-managed token packages for purchase"""
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(index=True)  # e.g. "Starter Pack", "Power Bundle"
    token_count: int  # Number of tokens in this package
    price_bdt: float  # Price in BDT
    is_active: bool = Field(default=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)

class TokenPurchase(SQLModel, table=True):
    """Track token purchases by users"""
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(sa_column=Column(Integer, ForeignKey("user.id", ondelete="CASCADE")))
    package_id: Optional[int] = Field(default=None, sa_column=Column(Integer, ForeignKey("tokenpackage.id", ondelete="SET NULL")))
    tokens_purchased: int
    amount_paid: float
    transaction_id: str = Field(unique=True, index=True)
    status: str = Field(default="Completed")  # Pending, Completed, Failed
    created_at: datetime = Field(default_factory=datetime.utcnow)

class SpecialReminder(SQLModel, table=True):
    """User-defined specific date reminders"""
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(sa_column=Column(Integer, ForeignKey("user.id", ondelete="CASCADE")))
    title: str
    remind_date: date
    remind_time: Optional[str] = None  # Time of day "HH:MM" (24h format)
    note: Optional[str] = None
    custom_message: Optional[str] = None  # Custom message body for email/telegram
    is_sent: bool = Field(default=False)
    created_at: datetime = Field(default_factory=datetime.utcnow)

class NotificationLog(SQLModel, table=True):
    """
    Log sent notifications to prevent duplicates.
    Unique constraint on (user_id, entity_type, entity_id, date)
    """
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(index=True)
    channel: str # email, whatsapp, telegram
    entity_type: str # job, university, special, summary
    entity_id: int # ID of the job/uni
    sent_at: datetime = Field(default_factory=datetime.utcnow)
