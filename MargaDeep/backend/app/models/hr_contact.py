from typing import Optional
from sqlmodel import SQLModel, Field, Column, ForeignKey, Integer
from datetime import datetime

class HRContactBase(SQLModel):
    name: str = Field(index=True)
    company: str
    email: Optional[str] = None
    linkedin_url: Optional[str] = None
    notes: Optional[str] = None

class HRContact(HRContactBase, table=True):
    __tablename__ = "hr_contact"
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(
        sa_column=Column(Integer, ForeignKey("user.id", ondelete="CASCADE"))
    )
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class HRContactCreate(HRContactBase):
    pass

class HRContactUpdate(SQLModel):
    name: Optional[str] = None
    company: Optional[str] = None
    email: Optional[str] = None
    linkedin_url: Optional[str] = None
    notes: Optional[str] = None

class HRContactRead(HRContactBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime
