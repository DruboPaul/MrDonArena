from __future__ import annotations
from typing import Optional
from sqlmodel import SQLModel, Field, Column, ForeignKey, Integer
from datetime import datetime, date


# --- Supervisor CRM Model ---

class SupervisorBase(SQLModel):
    name: str = Field(index=True)
    university: Optional[str] = None
    email: Optional[str] = None
    email_sent_date: Optional[date] = None
    response_sentiment: str = Field(default="No Response")  # Positive, Neutral, Negative, No Response
    follow_up_due_date: Optional[date] = None
    notes: Optional[str] = None
    research_interests: Optional[str] = None
    lab_website: Optional[str] = None
    research_area: Optional[str] = None
    website: Optional[str] = None
    linkedin_url: Optional[str] = None
    reminders_enabled: bool = Field(default=True)
    reminder_days: Optional[str] = None # Custom schedule for follow-ups


class Supervisor(SupervisorBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(
        sa_column=Column(Integer, ForeignKey("user.id", ondelete="CASCADE"))
    )
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


# --- Pydantic Schemas ---

class SupervisorCreate(SupervisorBase):
    pass


class SupervisorUpdate(SQLModel):
    name: Optional[str] = None
    university: Optional[str] = None
    email: Optional[str] = None
    email_sent_date: Optional[date] = None
    response_sentiment: Optional[str] = None
    follow_up_due_date: Optional[date] = None
    notes: Optional[str] = None
    research_area: Optional[str] = None
    website: Optional[str] = None
    linkedin_url: Optional[str] = None


class SupervisorRead(SupervisorBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime
