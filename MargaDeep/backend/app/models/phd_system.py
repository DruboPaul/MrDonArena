from __future__ import annotations
from typing import Optional, Dict, Any, List
from sqlmodel import SQLModel, Field, Column, JSON, Relationship, ForeignKey, Integer
from datetime import datetime

# --- PhD Resource Model ---

class PhDResourceBase(SQLModel):
    category: str  # "University", "Professor", "Scholarship"
    name: str = Field(index=True)
    country: Optional[str] = None
    details: Optional[str] = None
    link: Optional[str] = None
    is_active: bool = Field(default=True)
    custom_data: Dict[str, Any] = Field(default={}, sa_column=Column(JSON))

from sqlalchemy.orm import relationship

class PhDResource(PhDResourceBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    offers: List["PhDOffer"] = Relationship(
        sa_relationship=relationship("PhDOffer", back_populates="resource")
    )

# --- PhD Offer Model ---

class PhDOfferBase(SQLModel):
    target_tier: str = Field(default="All")  # "All", "Standard", "Pro", "Elite"
    offer_text: Optional[str] = None
    is_ad: bool = Field(default=False)
    is_active: bool = Field(default=True)

class PhDOffer(PhDOfferBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    resource_id: int = Field(sa_column=Column(Integer, ForeignKey("phdresource.id", ondelete="CASCADE")))
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    resource: "PhDResource" = Relationship(
        sa_relationship=relationship("PhDResource", back_populates="offers")
    )

# --- Pydantic Schemas ---

class PhDResourceCreate(PhDResourceBase):
    pass

class PhDResourceRead(PhDResourceBase):
    id: int
    created_at: datetime

class PhDOfferCreate(PhDOfferBase):
    resource_id: int

class PhDOfferRead(PhDOfferBase):
    id: int
    resource_id: int
    created_at: datetime
