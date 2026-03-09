# [PART 07] Pydantic schemas for project data
from pydantic import BaseModel, Field
from typing import List, Optional

class ImageItem(BaseModel):
    url: str
    caption: Optional[str] = None
    type: Optional[str] = 'image'

class NotebookItem(BaseModel):
    name: str
    url: str

class ProjectCreate(BaseModel):
    title: str
    slug: str
    description: str
    long_description: Optional[str] = None
    tags: List[str] = Field(default_factory=list)
    cover_image_url: Optional[str] = None
    images: List[ImageItem] = Field(default_factory=list)
    notebooks: List[NotebookItem] = Field(default_factory=list)
    code_repo: Optional[str] = None
    demo_url: Optional[str] = None
    published: bool = False
