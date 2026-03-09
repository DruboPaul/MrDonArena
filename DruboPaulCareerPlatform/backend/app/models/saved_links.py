from __future__ import annotations
from datetime import datetime
from typing import Optional
from sqlmodel import SQLModel, Field, Column, Integer, ForeignKey
from sqlalchemy import String

class SavedLinkBase(SQLModel):
    title: str
    url: str
    category: str  # "PhD", "International Job", "National Corporate Job", "National Govt. Job"
    notes: Optional[str] = None

class SavedLink(SavedLinkBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(sa_column=Column(Integer, ForeignKey("user.id", ondelete="CASCADE")))
    created_at: datetime = Field(default_factory=datetime.utcnow)

class SavedLinkCreate(SavedLinkBase):
    pass

class SavedLinkRead(SavedLinkBase):
    id: int
    user_id: int
    created_at: datetime
