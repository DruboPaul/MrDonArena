from __future__ import annotations
from typing import Optional, Dict, Any, List
from sqlmodel import SQLModel, Field, Column, JSON, Relationship, ForeignKey, Integer
from datetime import datetime

# --- Job Resource Model ---

class JobResourceBase(SQLModel):
    category: str  # "Company", "Recruiter", "Job Board"
    name: str = Field(index=True)
    country: Optional[str] = None
    industry: Optional[str] = None
    details: Optional[str] = None
    link: Optional[str] = None
    is_active: bool = Field(default=True)
    custom_data: Dict[str, Any] = Field(default={}, sa_column=Column(JSON))

from sqlalchemy.orm import relationship

class JobResource(JobResourceBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    offers: List["JobOffer"] = Relationship(
        sa_relationship=relationship("JobOffer", back_populates="resource")
    )

# --- Job Offer Model ---

class JobOfferBase(SQLModel):
    target_tier: str = Field(default="All")  # "All", "Standard", "Pro", "Elite"
    offer_text: Optional[str] = None
    is_ad: bool = Field(default=False)
    is_active: bool = Field(default=True)

class JobOffer(JobOfferBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    resource_id: int = Field(sa_column=Column(Integer, ForeignKey("jobresource.id", ondelete="CASCADE")))
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    resource: "JobResource" = Relationship(
        sa_relationship=relationship("JobResource", back_populates="offers")
    )

# --- Pydantic Schemas ---

class JobResourceCreate(JobResourceBase):
    pass

class JobResourceRead(JobResourceBase):
    id: int
    created_at: datetime

class JobOfferCreate(JobOfferBase):
    resource_id: int

class JobOfferRead(JobOfferBase):
    id: int
    resource_id: int
    created_at: datetime
