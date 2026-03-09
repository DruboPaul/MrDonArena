from typing import Optional
from sqlmodel import Field, SQLModel, Column, Integer, ForeignKey
from datetime import datetime

class ProjectBase(SQLModel):
    title: str = Field(index=True)
    description: Optional[str] = None
    tech_stack: Optional[str] = None # Stores a comma-separated list of technologies
    github_url: Optional[str] = None
    live_url: Optional[str] = None
    document_url: Optional[str] = None
    image_url: Optional[str] = None
    status: str = Field(default="Planning") # Planning, In Progress, Completed
    
    # Advanced / Academic Fields
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    research_paper_title: Optional[str] = None
    objectives: Optional[str] = None
    methodology: Optional[str] = None
    test_outcomes: Optional[str] = None # Stores JSON string or multi-line text mapping Test 1, 2, outcomes
    results: Optional[str] = None
    deployment_url: Optional[str] = None
    publication_link: Optional[str] = None
    team_members: Optional[str] = None # Comma-separated list
    notes: Optional[str] = None
    
class Project(ProjectBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(sa_column=Column(Integer, ForeignKey("user.id", ondelete="CASCADE")))
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class ProjectCreate(ProjectBase):
    pass

class ProjectRead(ProjectBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime

class ProjectUpdate(SQLModel):
    title: Optional[str] = None
    description: Optional[str] = None
    tech_stack: Optional[str] = None
    github_url: Optional[str] = None
    live_url: Optional[str] = None
    document_url: Optional[str] = None
    image_url: Optional[str] = None
    status: Optional[str] = None
    
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    research_paper_title: Optional[str] = None
    objectives: Optional[str] = None
    methodology: Optional[str] = None
    test_outcomes: Optional[str] = None
    results: Optional[str] = None
    deployment_url: Optional[str] = None
    publication_link: Optional[str] = None
    team_members: Optional[str] = None
    notes: Optional[str] = None
