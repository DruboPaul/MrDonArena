from typing import Optional
from sqlmodel import Field, SQLModel
from datetime import datetime

class DocumentLinkBase(SQLModel):
    title: str
    url: str
    category: str = "Certificate"
    notes: Optional[str] = None
    user_id: Optional[int] = Field(default=None, foreign_key="user.id")

class DocumentLink(DocumentLinkBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class DocumentLinkCreate(DocumentLinkBase):
    pass

class DocumentLinkRead(DocumentLinkBase):
    id: int
    created_at: datetime
    updated_at: datetime
