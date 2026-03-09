from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select, or_, and_, col
from typing import List, Any, Optional, Dict
from pydantic import BaseModel

from app.api import deps
from app.models.academic import University, AcademicUniversityRead, Professor, AcademicProfessorRead
from app.models.job import Job, JobRead
from app.models.note import Note, NoteRead

router = APIRouter()

class SearchResult(BaseModel):
    universities: List[AcademicUniversityRead] = []
    jobs: List[JobRead] = []
    notes: List[NoteRead] = []
    professors: List[AcademicProfessorRead] = []

@router.get("/", response_model=SearchResult)
def search_all(
    q: str,
    db: Session = Depends(deps.get_session),
    current_user: Any = Depends(deps.get_current_user)
) -> Any:
    """
    Global search across YOUR OWN entities.
    """
    query_str = q.strip()
    if not query_str:
        return SearchResult()

    is_or = " OR " in query_str
    is_and = " AND " in query_str

    if is_or:
        terms = [t.strip() for t in query_str.split(" OR ") if t.strip()]
        logic_func = or_
    elif is_and:
        terms = [t.strip() for t in query_str.split(" AND ") if t.strip()]
        logic_func = and_
    else:
        terms = [query_str]
        logic_func = or_

    def get_filters(model, fields, terms, logic_func):
        field_filters = []
        for term in terms:
            term_filters = [col(getattr(model, field)).ilike(f"%{term}%") for field in fields]
            field_filters.append(or_(*term_filters))
        
        # Combine search filters with User Isolation
        search_filter = field_filters[0] if len(field_filters) == 1 else logic_func(*field_filters)
        return and_(model.user_id == current_user.id, search_filter)

    # Search Universities
    uni_filters = get_filters(University, ["name", "country", "notes"], terms, logic_func)
    universities = db.exec(select(University).where(uni_filters)).all()
    
    # Search Jobs
    job_filters = get_filters(Job, ["title", "organization", "country", "notes"], terms, logic_func)
    jobs = db.exec(select(Job).where(job_filters)).all()
    
    # Search Notes
    note_filters = get_filters(Note, ["title", "content", "tags"], terms, logic_func)
    notes = db.exec(select(Note).where(note_filters)).all()
    
    # Search Professors (linked to Uni which is isolated)
    # Correct Way: Filter Professors by University user_id
    prof_search_filter = []
    for term in terms:
        term_filters = [
            Professor.name.ilike(f"%{term}%"),
            Professor.research_area.ilike(f"%{term}%")
        ]
        prof_search_filter.append(or_(*term_filters))
        
    prof_logic_filter = prof_search_filter[0] if len(prof_search_filter) == 1 else logic_func(*prof_search_filter)
    
    professors = db.exec(
        select(Professor)
        .join(University)
        .where(and_(University.user_id == current_user.id, prof_logic_filter))
    ).all()

    return SearchResult(
        universities=universities,
        jobs=jobs,
        notes=notes,
        professors=professors
    )
