from __future__ import annotations
from typing import Optional, List
from sqlmodel import SQLModel, Field, Column, ForeignKey, Integer, Relationship
from sqlalchemy.orm import relationship
from datetime import datetime


# --- Document Checklist Item Model ---

DEFAULT_DOCUMENTS = [
    "CV / Resume",
    "Statement of Purpose (SOP)",
    "Research Proposal",
    "Academic Transcript",
    "B.Sc Certificate",
    "MS Certificate",
    "B.Sc Transcript",
    "MS Transcript",
    "Letter of Recommendation (LOR)",
    "English Proficiency Test (IELTS/TOEFL)",
    "Passport Copy",
]

JOB_DEFAULT_DOCUMENTS = [
    "CV / Resume (Tailored)",
    "Cover Letter",
    "Transcript / Degree",
    "Passport / Work Permit",
    "Reference Contacts",
    "Portfolio / Project Links",
]


class DocumentItemBase(SQLModel):
    name: str
    status: str = Field(default="missing")  # "ready", "missing", "pending"
    cloud_link: Optional[str] = None
    is_default: bool = Field(default=True)
    order: int = Field(default=0)
    notes: Optional[str] = None


class DocumentItem(DocumentItemBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    application_id: Optional[int] = Field(
        default=None,
        sa_column=Column(Integer, ForeignKey("application.id", ondelete="CASCADE"))
    )
    job_id: Optional[int] = Field(
        default=None,
        sa_column=Column(Integer, ForeignKey("job.id", ondelete="CASCADE"))
    )
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


# --- Pydantic Schemas ---

class DocumentItemCreate(SQLModel):
    name: str
    status: str = "missing"
    cloud_link: Optional[str] = None
    notes: Optional[str] = None


class DocumentItemUpdate(SQLModel):
    name: Optional[str] = None
    status: Optional[str] = None
    cloud_link: Optional[str] = None
    notes: Optional[str] = None
    order: Optional[int] = None


class DocumentItemRead(DocumentItemBase):
    id: int
    application_id: int
    created_at: datetime
    updated_at: datetime
