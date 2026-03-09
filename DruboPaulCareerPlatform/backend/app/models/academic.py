from __future__ import annotations
from datetime import date
from typing import Optional, List, Dict, Any, TYPE_CHECKING
from sqlmodel import Field, SQLModel, Relationship, Column, JSON, ForeignKey, Integer
from sqlalchemy.orm import relationship

# --- PROFESSOR MODELS ---

class ProfessorBase(SQLModel):
    name: str = Field(index=True)
    email: Optional[str] = None
    research_area: Optional[str] = None
    project_topic: Optional[str] = None
    status: str = "Open"
    apply_date: Optional[date] = None
    custom_data: Dict[str, Any] = Field(default={}, sa_column=Column(JSON))
    university_id: Optional[int] = Field(default=None, sa_column=Column(Integer, ForeignKey("university.id", ondelete="CASCADE")))

class Professor(ProfessorBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    university: Optional["University"] = Relationship(sa_relationship=relationship("University", back_populates="professors"))

class ProfessorCreate(ProfessorBase):
    pass

class AcademicProfessorRead(ProfessorBase):
    id: int

class ProfessorUpdate(SQLModel):
    name: Optional[str] = None
    email: Optional[str] = None
    research_area: Optional[str] = None
    project_topic: Optional[str] = None
    status: Optional[str] = None
    apply_date: Optional[date] = None
    custom_data: Optional[Dict[str, Any]] = None
    university_id: Optional[int] = None

class UniversityUpdate(SQLModel):
    name: Optional[str] = None
    ranking: Optional[str] = None
    country: Optional[str] = None
    website: Optional[str] = None
    application_deadline: Optional[str] = None
    application_date: Optional[str] = None
    status: Optional[str] = None
    requirements: Optional[str] = None
    notes: Optional[str] = None
    custom_data: Optional[Dict[str, Any]] = None
    reminders_enabled: Optional[bool] = None
    reminder_days: Optional[str] = None

# --- UNIVERSITY MODELS ---

class UniversityBase(SQLModel):
    name: str = Field(index=True)
    ranking: Optional[str] = None
    country: Optional[str] = None
    website: Optional[str] = None
    application_deadline: Optional[str] = None
    application_date: Optional[str] = None
    status: str = "Not Started"
    requirements: Optional[str] = None
    notes: Optional[str] = None
    custom_data: Dict[str, Any] = Field(default={}, sa_column=Column(JSON))
    reminders_enabled: bool = Field(default=True)
    reminder_days: Optional[str] = None # Custom schedule for this specific university

class University(UniversityBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: Optional[int] = Field(default=None, sa_column=Column(Integer, ForeignKey("user.id", ondelete="CASCADE")))
    professors: List[Professor] = Relationship(sa_relationship=relationship("Professor", back_populates="university"))

class UniversityCreate(UniversityBase):
    professors: List[ProfessorCreate] = []

class AcademicUniversityRead(UniversityBase):
    id: int
    professors: List[AcademicProfessorRead] = []

# Rebuild models to handle relationships
University.model_rebuild()
AcademicUniversityRead.model_rebuild()
Professor.model_rebuild()
AcademicProfessorRead.model_rebuild()
ProfessorUpdate.model_rebuild()
