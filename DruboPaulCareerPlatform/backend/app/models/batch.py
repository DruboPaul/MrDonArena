from __future__ import annotations
from datetime import datetime
from typing import Optional, List, Dict, Any
from sqlmodel import SQLModel, Field, Relationship, Column, JSON, ForeignKey, Integer
from sqlalchemy.orm import relationship

# Junction table for multiple admins if needed later, but starting with owner_id in Batch for simplicity
# Or we can have a proper many-to-many. Let's stick to simple owner for now, can expand if requested.

class BatchBase(SQLModel):
    name: str = Field(index=True)
    description: Optional[str] = None
    institution: Optional[str] = None
    department: Optional[str] = None
    batch_year: Optional[str] = None
    is_active: bool = Field(default=True)
    
    # New: Email Templates for Batch Broadcasts
    email_template: Optional[str] = Field(default=None) # e.g., "Hello {name}, ..."
    default_message: Optional[str] = Field(default="Please check the portal for updates.")

class Batch(BatchBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    owner_id: int = Field(sa_column=Column(Integer, ForeignKey("user.id", ondelete="CASCADE")))
    created_at: datetime = Field(default_factory=datetime.utcnow)

    # Relationships
    owner: "User" = Relationship(sa_relationship=relationship("User", back_populates="owned_batches"))
    keys: List["BatchKey"] = Relationship(sa_relationship=relationship("BatchKey", back_populates="batch"))
    data_records: List["BatchData"] = Relationship(sa_relationship=relationship("BatchData", back_populates="batch"))

class BatchCreate(BatchBase):
    pass

class BatchRead(BatchBase):
    id: int
    owner_id: int
    created_at: datetime

# Store flexible data for students (e.g. results, attendance)
# Key identifier is usually Student ID or Email
class BatchData(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    batch_id: int = Field(sa_column=Column(Integer, ForeignKey("batch.id", ondelete="CASCADE")))
    
    # Identifiers to match with the Key input
    student_id: Optional[str] = Field(index=True) # e.g. "1803065"
    email: Optional[str] = Field(index=True)
    name: Optional[str] = None
    
    # The actual data blob (Grades, Comments, Status)
    data: Dict[str, Any] = Field(default={}, sa_column=Column(JSON))
    
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    batch: "Batch" = Relationship(sa_relationship=relationship("Batch", back_populates="data_records"))

class BatchKey(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    batch_id: int = Field(sa_column=Column(Integer, ForeignKey("batch.id", ondelete="CASCADE")))
    
    key_string: str = Field(unique=True, index=True) # The secret code
    name: str # e.g. "Fall 2025 Sync Key"
    
    # Platform Fee Configuration
    price_bdt: float = Field(default=0.0) # Fee to platform owner
    is_active: bool = Field(default=True)
    
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    batch: "Batch" = Relationship(sa_relationship=relationship("Batch", back_populates="keys"))
    sync_logs: List["SyncLog"] = Relationship(sa_relationship=relationship("SyncLog", back_populates="key"))

class SyncLog(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    key_id: int = Field(sa_column=Column(Integer, ForeignKey("batchkey.id", ondelete="SET NULL")))
    user_id: int = Field(sa_column=Column(Integer, ForeignKey("user.id", ondelete="CASCADE")))
    
    synced_at: datetime = Field(default_factory=datetime.utcnow)
    records_fetched: int = Field(default=0)
    
    key: Optional["BatchKey"] = Relationship(sa_relationship=relationship("BatchKey", back_populates="sync_logs"))
    user: "User" = Relationship(sa_relationship=relationship("User")) # Link to the student who synced

class PlatformPayment(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(sa_column=Column(Integer, ForeignKey("user.id", ondelete="SET NULL")))
    key_id: int = Field(sa_column=Column(Integer, ForeignKey("batchkey.id", ondelete="SET NULL")))
    
    amount_bdt: float
    transaction_id: str = Field(unique=True)
    payment_method: str
    status: str = "Completed" # Pending, Completed, Failed
    
    created_at: datetime = Field(default_factory=datetime.utcnow)
