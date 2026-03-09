from __future__ import annotations
from typing import Optional, List
from sqlmodel import Field, SQLModel, Relationship, Column, ForeignKey, Integer
from sqlalchemy.orm import relationship
from datetime import datetime

class NoteBase(SQLModel):
    title: str
    content: str
    is_sensitive: bool = False
    tags: Optional[str] = None # Comma separated tags

class Note(NoteBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(sa_column=Column(Integer, ForeignKey("user.id", ondelete="CASCADE")))
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    user: "User" = Relationship(sa_relationship=relationship("User", back_populates="notes"))

class NoteCreate(NoteBase):
    pass

class NoteRead(NoteBase):
    id: int
    created_at: datetime
    updated_at: datetime
