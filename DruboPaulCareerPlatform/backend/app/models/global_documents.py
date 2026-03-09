from __future__ import annotations
from datetime import datetime
from typing import Optional
from sqlmodel import SQLModel, Field, Column, Integer, ForeignKey

class GlobalDocumentBase(SQLModel):
    name: str # SOP, Cover Letter, CV, etc.
    url: str
    notes: Optional[str] = None

class GlobalDocument(GlobalDocumentBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(sa_column=Column(Integer, ForeignKey("user.id", ondelete="CASCADE")))
    created_at: datetime = Field(default_factory=datetime.utcnow)

class GlobalDocumentCreate(GlobalDocumentBase):
    pass

class GlobalDocumentRead(GlobalDocumentBase):
    id: int
    user_id: int
    created_at: datetime
