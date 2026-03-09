from __future__ import annotations
from datetime import datetime, date
from typing import Optional, List
from sqlmodel import SQLModel, Field, Column, Integer, ForeignKey


# ─── Opportunity ──────────────────────────────────────────────────────────────

class OpportunityBase(SQLModel):
    title: str
    university_name: str
    country: str = Field(index=True)
    department: Optional[str] = None
    degree_type: str = Field(default="PhD")  # PhD, Masters, PostDoc
    funding_type: str = Field(default="Unknown", index=True)  # Fully Funded, Partial, Self-Funded, Unknown
    stipend_min: Optional[float] = None
    stipend_max: Optional[float] = None
    tuition_covered: bool = Field(default=False)
    health_insurance: bool = Field(default=False)
    deadline: Optional[str] = Field(default=None, index=True)
    start_term: Optional[str] = None  # e.g. "Fall 2026", "Spring 2027"
    contact_person: Optional[str] = None
    contact_email: Optional[str] = None
    application_link: Optional[str] = None
    description: Optional[str] = None
    source_type: Optional[str] = None  # website, email, social_media, personal
    source_url: Optional[str] = None


class Opportunity(OpportunityBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    submitted_by_user_id: int = Field(
        sa_column=Column(Integer, ForeignKey("user.id", ondelete="CASCADE"))
    )
    submission_status: str = Field(default="pending", index=True)  # pending, approved, rejected
    reviewed_by_admin_id: Optional[int] = Field(
        default=None,
        sa_column=Column(Integer, ForeignKey("user.id", ondelete="SET NULL"), nullable=True)
    )
    review_notes: Optional[str] = None
    is_public: bool = Field(default=False)
    is_verified: bool = Field(default=False)
    views_count: int = Field(default=0)
    saves_count: int = Field(default=0)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    reviewed_at: Optional[datetime] = None


# ─── Required Documents per Opportunity ───────────────────────────────────────

class OpportunityRequiredDocument(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    opportunity_id: int = Field(
        sa_column=Column(Integer, ForeignKey("opportunity.id", ondelete="CASCADE"))
    )
    document_name: str  # e.g. "CV", "SOP", "Research Proposal"
    is_required: bool = Field(default=True)


# ─── User Saves / Bookmarks ──────────────────────────────────────────────────

class OpportunitySave(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(
        sa_column=Column(Integer, ForeignKey("user.id", ondelete="CASCADE"))
    )
    opportunity_id: int = Field(
        sa_column=Column(Integer, ForeignKey("opportunity.id", ondelete="CASCADE"))
    )
    created_at: datetime = Field(default_factory=datetime.utcnow)
