from fastapi import APIRouter, Depends, HTTPException, Query
from sqlmodel import Session, select, func, col
from typing import Optional, List
from datetime import datetime

from app.db.session import get_session
from app.api.deps import get_current_user, reusable_oauth2
from app.models.models import User, SecurityAuditLog
from app.models.opportunity import (
    Opportunity,
    OpportunityBase,
    OpportunityRequiredDocument,
    OpportunitySave,
)
from jose import jwt
from app.core.config import settings

router = APIRouter()


# ─── Tier helpers ─────────────────────────────────────────────────────────────

FREE_SAVE_LIMIT = 3
PRO_TIERS = {"Premium", "Elite", "Pro"}
PREMIUM_TIERS = {"Elite", "Premium"}


def _get_optional_user(
    db: Session = Depends(get_session),
    token: Optional[str] = Depends(reusable_oauth2),
) -> Optional[User]:
    """Return current user if token provided, else None (public access)."""
    if not token:
        return None
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        user_id = payload.get("sub")
        if payload.get("type") != "access":
            return None
        return db.get(User, user_id)
    except Exception:
        return None


# ─── Public Discover ──────────────────────────────────────────────────────────

@router.get("/discover")
def discover_opportunities(
    country: Optional[str] = None,
    degree_type: Optional[str] = None,
    funding_type: Optional[str] = None,
    search: Optional[str] = None,
    verified_only: bool = False,
    sort_by: str = "deadline",  # deadline, created_at, saves_count
    page: int = Query(1, ge=1),
    per_page: int = Query(12, ge=1, le=50),
    db: Session = Depends(get_session),
):
    """Public endpoint — returns only approved opportunities."""
    query = select(Opportunity).where(
        Opportunity.submission_status == "approved",
        Opportunity.is_public == True,
    )

    if country:
        query = query.where(Opportunity.country == country)
    if degree_type:
        query = query.where(Opportunity.degree_type == degree_type)
    if funding_type:
        query = query.where(Opportunity.funding_type == funding_type)
    if verified_only:
        query = query.where(Opportunity.is_verified == True)
    if search:
        search_term = f"%{search}%"
        query = query.where(
            (col(Opportunity.title).ilike(search_term))
            | (col(Opportunity.university_name).ilike(search_term))
            | (col(Opportunity.department).ilike(search_term))
            | (col(Opportunity.description).ilike(search_term))
        )

    # Sorting
    if sort_by == "saves_count":
        query = query.order_by(col(Opportunity.saves_count).desc())
    elif sort_by == "created_at":
        query = query.order_by(col(Opportunity.created_at).desc())
    else:
        query = query.order_by(col(Opportunity.deadline).asc())

    # Count
    count_query = select(func.count()).select_from(
        query.subquery()
    )
    total = db.exec(count_query).one()

    # Paginate
    results = db.exec(query.offset((page - 1) * per_page).limit(per_page)).all()

    return {
        "items": results,
        "total": total,
        "page": page,
        "per_page": per_page,
        "pages": (total + per_page - 1) // per_page,
    }


# ─── View Single Opportunity ─────────────────────────────────────────────────

@router.get("/{opportunity_id}")
def get_opportunity(
    opportunity_id: int,
    db: Session = Depends(get_session),
):
    opp = db.get(Opportunity, opportunity_id)
    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")
    if opp.submission_status != "approved" and not opp.is_public:
        raise HTTPException(status_code=404, detail="Opportunity not found")

    # Increment view count
    opp.views_count += 1
    db.add(opp)
    db.commit()
    db.refresh(opp)

    # Get required documents
    docs = db.exec(
        select(OpportunityRequiredDocument).where(
            OpportunityRequiredDocument.opportunity_id == opportunity_id
        )
    ).all()

    return {"opportunity": opp, "required_documents": docs}


# ─── Submit Opportunity ───────────────────────────────────────────────────────

@router.post("/submit")
def submit_opportunity(
    data: OpportunityBase,
    required_documents: Optional[List[str]] = None,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    """User submits an opportunity for admin review."""
    opp = Opportunity(
        **data.dict(),
        submitted_by_user_id=current_user.id,
        submission_status="pending",
        is_public=False,
        is_verified=False,
    )
    db.add(opp)
    db.commit()
    db.refresh(opp)

    # Add required documents if provided
    if required_documents:
        for doc_name in required_documents:
            doc = OpportunityRequiredDocument(
                opportunity_id=opp.id,
                document_name=doc_name,
                is_required=True,
            )
            db.add(doc)
        db.commit()

    return {"status": "submitted", "id": opp.id, "message": "Your submission is pending admin review."}


# ─── Save / Unsave ────────────────────────────────────────────────────────────

@router.post("/{opportunity_id}/save")
def save_opportunity(
    opportunity_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    # Check opportunity exists and is public
    opp = db.get(Opportunity, opportunity_id)
    if not opp or opp.submission_status != "approved":
        raise HTTPException(status_code=404, detail="Opportunity not found")

    # Check if already saved
    existing = db.exec(
        select(OpportunitySave).where(
            OpportunitySave.user_id == current_user.id,
            OpportunitySave.opportunity_id == opportunity_id,
        )
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Already saved")

    # Tier gating: Free users can save max 3
    if current_user.tier not in PRO_TIERS:
        save_count = db.exec(
            select(func.count()).where(OpportunitySave.user_id == current_user.id)
        ).one()
        if save_count >= FREE_SAVE_LIMIT:
            raise HTTPException(
                status_code=403,
                detail=f"Free tier is limited to {FREE_SAVE_LIMIT} saves. Upgrade to Pro for unlimited.",
            )

    save = OpportunitySave(
        user_id=current_user.id,
        opportunity_id=opportunity_id,
    )
    db.add(save)

    # Update saves_count
    opp.saves_count += 1
    db.add(opp)
    db.commit()

    return {"status": "saved"}


@router.delete("/{opportunity_id}/save")
def unsave_opportunity(
    opportunity_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    save = db.exec(
        select(OpportunitySave).where(
            OpportunitySave.user_id == current_user.id,
            OpportunitySave.opportunity_id == opportunity_id,
        )
    ).first()
    if not save:
        raise HTTPException(status_code=404, detail="Not saved")

    db.delete(save)

    # Decrement saves_count
    opp = db.get(Opportunity, opportunity_id)
    if opp and opp.saves_count > 0:
        opp.saves_count -= 1
        db.add(opp)

    db.commit()
    return {"status": "unsaved"}


# ─── Saved List ───────────────────────────────────────────────────────────────

@router.get("/saved/list")
def get_saved_opportunities(
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    saves = db.exec(
        select(OpportunitySave)
        .where(OpportunitySave.user_id == current_user.id)
        .order_by(col(OpportunitySave.created_at).desc())
    ).all()

    opportunity_ids = [s.opportunity_id for s in saves]
    if not opportunity_ids:
        return []

    opportunities = db.exec(
        select(Opportunity).where(col(Opportunity.id).in_(opportunity_ids))
    ).all()

    return opportunities


# ─── My Submissions ──────────────────────────────────────────────────────────

@router.get("/my/submissions")
def get_my_submissions(
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    submissions = db.exec(
        select(Opportunity)
        .where(Opportunity.submitted_by_user_id == current_user.id)
        .order_by(col(Opportunity.created_at).desc())
    ).all()
    return submissions


# ─── Convert to Application ──────────────────────────────────────────────────

@router.post("/{opportunity_id}/convert")
def convert_to_application(
    opportunity_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    """Convert a saved opportunity into a tracked Application. Pro+ only."""
    if current_user.tier not in PRO_TIERS:
        raise HTTPException(
            status_code=403,
            detail="Convert to Application is a Pro feature. Please upgrade.",
        )

    opp = db.get(Opportunity, opportunity_id)
    if not opp or opp.submission_status != "approved":
        raise HTTPException(status_code=404, detail="Opportunity not found")

    # Create Application from Opportunity
    from app.models.models import Application

    app = Application(
        category="PhD",
        title=f"{opp.degree_type} - {opp.university_name}",
        role=opp.department,
        status="Drafting",
        deadline=opp.deadline,
        description=opp.description,
        priority="Medium",
        funding_info=opp.funding_type,
        user_id=current_user.id,
    )
    db.add(app)
    db.commit()
    db.refresh(app)

    # Auto-init document checklist from opportunity required docs
    from app.models.document_checklist import DocumentItem

    req_docs = db.exec(
        select(OpportunityRequiredDocument).where(
            OpportunityRequiredDocument.opportunity_id == opportunity_id
        )
    ).all()

    if req_docs:
        for doc in req_docs:
            item = DocumentItem(
                application_id=app.id,
                user_id=current_user.id,
                document_name=doc.document_name,
                status="missing",
            )
            db.add(item)
    else:
        # Fall back to default template
        defaults = ["CV / Resume", "Statement of Purpose", "Research Proposal",
                     "Letters of Recommendation", "Transcripts", "English Proficiency"]
        for name in defaults:
            item = DocumentItem(
                application_id=app.id,
                user_id=current_user.id,
                document_name=name,
                status="missing",
            )
            db.add(item)

    db.commit()

    return {
        "status": "converted",
        "application_id": app.id,
        "message": f"Created application for {opp.university_name} with document checklist.",
    }
