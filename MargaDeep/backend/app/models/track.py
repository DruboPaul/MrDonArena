from __future__ import annotations
from datetime import datetime
from typing import Optional, List
from sqlmodel import SQLModel, Field, Relationship, Column, ForeignKey, Integer
from sqlalchemy.orm import relationship

class TrackBase(SQLModel):
    name: str
    icon: str = Field(default="briefcase") # Lucide icon name
    color: str = Field(default="#3b82f6") # Default blue
    is_default: bool = Field(default=False)

class Track(TrackBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(sa_column=Column(Integer, ForeignKey("user.id", ondelete="CASCADE")))
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    # Relationships
    user: "User" = Relationship(sa_relationship=relationship("User", back_populates="tracks"))
    applications: List["Application"] = Relationship(sa_relationship=relationship("Application", back_populates="track"))

class TrackCreate(TrackBase):
    pass

class TrackRead(TrackBase):
    id: int
    user_id: int
    created_at: datetime
