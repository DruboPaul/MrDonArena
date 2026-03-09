from __future__ import annotations
from typing import Optional
from sqlmodel import SQLModel, Field, Column, ForeignKey, Integer
from datetime import datetime


# Default templates per category
DEFAULT_TEMPLATES = {
    "phd": {
        "subject": "🎓 PhD Deadline Alert: {{title}}",
        "body": "🎓 **PhD Application Alert**\n\nYour application for **{{title}}** is due in **{{days_left}} days** ({{deadline}}).\n\n📌 Don't miss this deadline! Make sure all documents (SOP, CV, LOR) are ready.\n\n— MargaDeep Career Navigation System"
    },
    "job": {
        "subject": "💼 Job Deadline Alert: {{title}}",
        "body": "💼 **Job Application Alert**\n\nYour application for **{{title}}** at **{{organization}}** is due in **{{days_left}} days** ({{deadline}}).\n\n📌 Ensure your cover letter and resume are polished!\n\n— MargaDeep Career Navigation System"
    },
    "project": {
        "subject": "🔬 Project Deadline Alert: {{title}}",
        "body": "🔬 **Project Deadline Alert**\n\nYour project **{{title}}** deadline is in **{{days_left}} days** ({{deadline}}).\n\n📌 Review your progress and finalize deliverables.\n\n— MargaDeep Career Navigation System"
    },
    "custom": {
        "subject": "🔔 Reminder: {{title}}",
        "body": "🔔 **Custom Reminder**\n\n{{title}}\n\n📅 Scheduled for: {{deadline}}\n\n— MargaDeep Career Navigation System"
    },
}


class MessageTemplateBase(SQLModel):
    category: str  # "phd", "job", "project", "custom"
    subject: str
    body: str  # Supports {{title}}, {{deadline}}, {{days_left}}, {{organization}}
    is_default: bool = Field(default=True)


class MessageTemplate(MessageTemplateBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(sa_column=Column(Integer, ForeignKey("user.id", ondelete="CASCADE")))
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class MessageTemplateCreate(SQLModel):
    category: str
    subject: str
    body: str


class MessageTemplateUpdate(SQLModel):
    subject: Optional[str] = None
    body: Optional[str] = None


class MessageTemplateRead(MessageTemplateBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime
