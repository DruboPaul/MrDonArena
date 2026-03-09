from __future__ import annotations
from typing import Optional
from sqlmodel import SQLModel, Field, Column, ForeignKey, Integer
from datetime import datetime


# --- Application Professor Model ---
# Links multiple professors to a single Application

class ApplicationProfessorBase(SQLModel):
    name: str
    email: Optional[str] = None
    linkedin_url: Optional[str] = None
    research_interest: Optional[str] = None
    note: Optional[str] = None
    sort_order: int = Field(default=0)


class ApplicationProfessor(ApplicationProfessorBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(
        sa_column=Column(Integer, ForeignKey("user.id", ondelete="CASCADE"))
    )
    application_id: int = Field(
        sa_column=Column(Integer, ForeignKey("application.id", ondelete="CASCADE"))
    )
    created_at: datetime = Field(default_factory=datetime.utcnow)


# --- Pydantic Schemas ---

class ApplicationProfessorCreate(SQLModel):
    name: str
    email: Optional[str] = None
    linkedin_url: Optional[str] = None
    research_interest: Optional[str] = None
    note: Optional[str] = None
    sort_order: int = 0
    application_id: int


class ApplicationProfessorUpdate(SQLModel):
    name: Optional[str] = None
    email: Optional[str] = None
    linkedin_url: Optional[str] = None
    research_interest: Optional[str] = None
    note: Optional[str] = None
    sort_order: Optional[int] = None


class ApplicationProfessorRead(ApplicationProfessorBase):
    id: int
    user_id: int
    application_id: int
    created_at: datetime
