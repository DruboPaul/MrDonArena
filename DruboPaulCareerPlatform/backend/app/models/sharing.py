from __future__ import annotations
from datetime import datetime
from typing import Optional, List, Dict, Any
from sqlmodel import SQLModel, Field, Relationship, Column, JSON, ForeignKey, Integer
from sqlalchemy.orm import relationship

class DataShareKey(SQLModel, table=True):
    """Keys for sharing specific data fields with other users"""
    id: Optional[int] = Field(default=None, primary_key=True)
    owner_id: int = Field(sa_column=Column(Integer, ForeignKey("user.id", ondelete="CASCADE")))
    
    key_string: str = Field(unique=True, index=True)  # The shareable code
    name: str  # e.g. "My PhD Profile Share"
    shared_fields: Dict[str, Any] = Field(default={}, sa_column=Column(JSON))  # List of field names to expose
    
    # Token economics
    token_cost: int = Field(default=1)  # Tokens required per redeem
    max_uses: Optional[int] = None  # None = unlimited
    current_uses: int = Field(default=0)
    
    expires_at: Optional[datetime] = None
    is_active: bool = Field(default=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    # Relationships
    access_logs: List["DataShareLog"] = Relationship(sa_relationship=relationship("DataShareLog", back_populates="share_key"))

class DataShareLog(SQLModel, table=True):
    """Log each time a share key is redeemed"""
    id: Optional[int] = Field(default=None, primary_key=True)
    key_id: int = Field(sa_column=Column(Integer, ForeignKey("datasharekey.id", ondelete="CASCADE")))
    requester_id: int = Field(sa_column=Column(Integer, ForeignKey("user.id", ondelete="CASCADE")))
    
    tokens_spent: int
    accessed_at: datetime = Field(default_factory=datetime.utcnow)
    
    # Relationships
    share_key: "DataShareKey" = Relationship(sa_relationship=relationship("DataShareKey", back_populates="access_logs"))
