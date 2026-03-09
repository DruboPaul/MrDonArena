from __future__ import annotations
from typing import Optional, Dict, Any, List
from sqlmodel import Field, SQLModel, Column, JSON, ForeignKey, Integer
from datetime import date, datetime

class JobBase(SQLModel):
    title: str = Field(index=True)
    organization: str
    job_type: str  # PhD, MSc, Govt, Private_National, Private_Intl, Undergrad, PostDoc
    country: str
    status: str = "Applied"
    deadline: Optional[datetime] = None  # Now supports date + time
    apply_date: Optional[date] = None
    interview_date: Optional[date] = None
    
    url: Optional[str] = None
    source_link: Optional[str] = None
    application_link: Optional[str] = None
    company_linkedin: Optional[str] = None
    
    requirements: Optional[str] = None
    notes: Optional[str] = None
    cv_link: Optional[str] = None
    
    # Drafts
    cover_letter_draft: Optional[str] = None
    email_draft: Optional[str] = None
    referral_draft: Optional[str] = None
    sop_draft: Optional[str] = None
    
    custom_data: Dict[str, Any] = Field(default={}, sa_column=Column(JSON))
    reminders_enabled: bool = Field(default=True)
    reminder_days: Optional[str] = None # Custom schedule for this specific job

class Job(JobBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: Optional[int] = Field(default=None, sa_column=Column(Integer, ForeignKey("user.id", ondelete="CASCADE")))
    hr_contact_id: Optional[int] = Field(default=None, foreign_key="hr_contact.id")
    
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class JobCreate(JobBase):
    hr_contact_id: Optional[int] = None

class JobUpdate(SQLModel):
    title: Optional[str] = None
    organization: Optional[str] = None
    job_type: Optional[str] = None
    country: Optional[str] = None
    status: Optional[str] = None
    deadline: Optional[datetime] = None
    apply_date: Optional[date] = None
    interview_date: Optional[date] = None
    url: Optional[str] = None
    source_link: Optional[str] = None
    application_link: Optional[str] = None
    company_linkedin: Optional[str] = None
    requirements: Optional[str] = None
    notes: Optional[str] = None
    cv_link: Optional[str] = None
    cover_letter_draft: Optional[str] = None
    email_draft: Optional[str] = None
    referral_draft: Optional[str] = None
    sop_draft: Optional[str] = None
    hr_contact_id: Optional[int] = None
    custom_data: Optional[Dict[str, Any]] = None
    reminders_enabled: Optional[bool] = None
    reminder_days: Optional[str] = None

class JobRead(JobBase):
    id: int
    user_id: Optional[int] = None
    hr_contact_id: Optional[int] = None
    created_at: datetime
    updated_at: datetime

class JobReadWithHR(JobRead):
    hr_contact: Optional["HRContact"] = None
