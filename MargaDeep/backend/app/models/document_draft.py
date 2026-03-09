from __future__ import annotations
from typing import Optional
from sqlmodel import SQLModel, Field, Column, ForeignKey, Integer
from datetime import datetime


# Default draft types for PhD applications
PHD_DRAFT_TYPES = [
    {"draft_type": "cv", "title": "CV / Resume"},
    {"draft_type": "sop", "title": "Statement of Purpose (SOP)"},
    {"draft_type": "lor", "title": "Letter of Recommendation (LOR)"},
    {"draft_type": "cover_letter", "title": "Cover Letter"},
    {"draft_type": "eoi", "title": "Expression of Interest (EOI)"},
    {"draft_type": "professor_email", "title": "Email for Professor"},
]

# Default draft types for Job applications
JOB_DRAFT_TYPES = [
    {"draft_type": "cover_letter", "title": "Cover Letter"},
    {"draft_type": "email_draft", "title": "Email Draft"},
    {"draft_type": "application_notes", "title": "Application Notes"},
]


class DocumentDraftBase(SQLModel):
    draft_type: str  # "cv", "sop", "lor", "cover_letter", "eoi", "professor_email", "email_draft", "application_notes"
    title: str
    content: str = Field(default="")  # Rich text HTML content


class DocumentDraft(DocumentDraftBase, table=True):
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


class DocumentDraftCreate(SQLModel):
    draft_type: str
    title: str
    content: str = ""
    application_id: Optional[int] = None
    job_id: Optional[int] = None


class DocumentDraftUpdate(SQLModel):
    title: Optional[str] = None
    content: Optional[str] = None


class DocumentDraftRead(DocumentDraftBase):
    id: int
    application_id: Optional[int]
    job_id: Optional[int]
    created_at: datetime
    updated_at: datetime
