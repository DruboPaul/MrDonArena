from __future__ import annotations
from datetime import datetime, date
from typing import Optional, List, Dict
from sqlmodel import SQLModel, Field, Relationship, Column, JSON, ForeignKey, Integer
from sqlalchemy.orm import relationship
from app.models.supervisor import Supervisor
from app.models.application_professor import ApplicationProfessor, ApplicationProfessorRead

class UserBase(SQLModel):
    email: str = Field(unique=True, index=True)
    is_admin: bool = Field(default=True)  # Always admin for personal platform
    role: str = Field(default="Admin")
    telegram_chat_id: Optional[str] = None
    reminders_enabled: bool = Field(default=True)
    custom_reminder_days: int = Field(default=3)
    is_active: bool = Field(default=True)  # Always active for personal platform
    alert_email: Optional[str] = None
    resend_api_key: Optional[str] = None
    email_configs: List[Dict[str, str]] = Field(default=[], sa_column=Column(JSON))
    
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
    reminder_days: str = Field(default="7,3,1,0")

    # Alert Limits & Custom Templates
    max_daily_alerts: int = Field(default=5)
    email_alert_template: Optional[str] = None
    telegram_alert_template: Optional[str] = None

    # JSON field to store specific alert preferences
    alert_preferences: Dict[str, bool] = Field(default={}, sa_column=Column(JSON))

class User(UserBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    hashed_password: str
    
    applications: List["Application"] = Relationship(sa_relationship=relationship("Application", back_populates="user"))
    tracks: List["Track"] = Relationship(sa_relationship=relationship("Track", back_populates="user"))
    notes: List["Note"] = Relationship(sa_relationship=relationship("Note", back_populates="user"))

class AdminSettings(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    
    # Notification Settings
    reminder_window: int = Field(default=7)  # Days before deadline to remind
    summary_freq: str = Field(default="weekly")  # weekly, daily, monthly
    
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
    funding_amount: Optional[str] = None
    interview_date: Optional[str] = None
    ai_fit_score: Optional[int] = None  # 0-100
    application_type: str = Field(default="Central")  # "Central", "Professor-Led"
    country: Optional[str] = None
    phd_topic: Optional[str] = None
    email_deadline: Optional[str] = None
    sop_draft: Optional[str] = None
    cover_letter_draft: Optional[str] = None
    eoi_draft: Optional[str] = None
    lor_draft: Optional[str] = None
    professor_name: Optional[str] = None  # Free-text professor name (no CRM required)
    application_link: Optional[str] = None  # Direct application portal URL
    sort_order: int = Field(default=0)  # For drag & drop reordering
    reminders_enabled: bool = Field(default=True)
    reminder_days: Optional[str] = None # Custom schedule for this specific app

class Application(ApplicationBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(sa_column=Column(Integer, ForeignKey("user.id", ondelete="CASCADE")))
    track_id: Optional[int] = Field(default=None, sa_column=Column(Integer, ForeignKey("track.id", ondelete="CASCADE")))
    university_id: Optional[int] = Field(default=None, sa_column=Column(Integer, ForeignKey("university.id", ondelete="SET NULL")))
    supervisor_id: Optional[int] = Field(default=None, sa_column=Column(Integer, ForeignKey("supervisor.id", ondelete="SET NULL")))
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    user: User = Relationship(sa_relationship=relationship("User", back_populates="applications"))
    track: Optional["Track"] = Relationship(sa_relationship=relationship("Track", back_populates="applications"))
    supervisor: Optional[Supervisor] = Relationship(
        sa_relationship=relationship("Supervisor", backref="applications")
    )
    professors: List[ApplicationProfessor] = Relationship(
        sa_relationship=relationship("ApplicationProfessor", backref="application", cascade="all, delete-orphan")
    )

class ApplicationRead(ApplicationBase):
    id: int
    user_id: int
    track_id: Optional[int] = None
    university_id: Optional[int] = None
    supervisor_id: Optional[int] = None
    created_at: datetime
    supervisor: Optional[Supervisor] = None
    professor_name: Optional[str] = None
    professors: List[ApplicationProfessorRead] = []

class SecurityAuditLog(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(index=True)
    action: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    ip_address: Optional[str] = None

class SpecialReminder(SQLModel, table=True):
    """User-defined specific date reminders"""
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(sa_column=Column(Integer, ForeignKey("user.id", ondelete="CASCADE")))
    title: str
    remind_date: date
    note: Optional[str] = None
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
