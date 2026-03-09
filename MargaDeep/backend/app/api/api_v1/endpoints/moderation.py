from fastapi import APIRouter, Depends, HTTPException, Query
from sqlmodel import Session, select, func, col
from typing import Optional
from datetime import datetime
from pydantic import BaseModel

from app.db.session import get_session
from app.api.deps import get_current_admin_user
from app.models.models import User, SecurityAuditLog
from app.models.opportunity import Opportunity, OpportunityBase

router = APIRouter()


# ─── Request schemas ─────────────────────────────────────────────────────────

class ModerationAction(BaseModel):
    review_notes: Optional[str] = None


class ModerationEdit(BaseModel):
    title: Optional[str] = None
    university_name: Optional[str] = None
    country: Optional[str] = None
    department: Optional[str] = None
    degree_type: Optional[str] = None
    funding_type: Optional[str] = None
    stipend_min: Optional[float] = None
    stipend_max: Optional[float] = None
    tuition_covered: Optional[bool] = None
    health_insurance: Optional[bool] = None
    deadline: Optional[str] = None
    start_term: Optional[str] = None
    contact_person: Optional[str] = None
    contact_email: Optional[str] = None
    application_link: Optional[str] = None
    description: Optional[str] = None
    source_type: Optional[str] = None
    source_url: Optional[str] = None
    review_notes: Optional[str] = None


# ─── Audit helper ─────────────────────────────────────────────────────────────

def _log_moderation(db: Session, admin: User, action: str, target_id: int, details: str = ""):
    log = SecurityAuditLog(
        user_id=admin.id,
        action=f"moderation:{action}",
        details=f"opportunity_id={target_id} {details}".strip(),
        ip_address="system",
    )
    db.add(log)


# ─── Moderation Queue ────────────────────────────────────────────────────────

@router.get("/queue")
def moderation_queue(
    status: Optional[str] = Query("pending", regex="^(pending|approved|rejected|all)$"),
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_session),
    admin: User = Depends(get_current_admin_user),
):
    """Admin: list submissions filtered by status."""
    query = select(Opportunity)

    if status and status != "all":
        query = query.where(Opportunity.submission_status == status)

    query = query.order_by(col(Opportunity.created_at).desc())

    # Count
    count_q = select(func.count()).select_from(query.subquery())
    total = db.exec(count_q).one()

    # Paginate
    items = db.exec(query.offset((page - 1) * per_page).limit(per_page)).all()

    # Enrich with submitter emails
    enriched = []
    for opp in items:
        submitter = db.get(User, opp.submitted_by_user_id)
        enriched.append({
            **opp.dict(),
            "submitter_email": submitter.email if submitter else "unknown",
        })

    return {
        "items": enriched,
        "total": total,
        "page": page,
        "pages": (total + per_page - 1) // per_page,
    }


# ─── Approve ──────────────────────────────────────────────────────────────────

@router.put("/{opportunity_id}/approve")
def approve_opportunity(
    opportunity_id: int,
    body: ModerationAction = ModerationAction(),
    db: Session = Depends(get_session),
    admin: User = Depends(get_current_admin_user),
):
    opp = db.get(Opportunity, opportunity_id)
    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")

    opp.submission_status = "approved"
    opp.is_public = True
    opp.reviewed_by_admin_id = admin.id
    opp.reviewed_at = datetime.utcnow()
    if body.review_notes:
        opp.review_notes = body.review_notes

    db.add(opp)
    _log_moderation(db, admin, "approve", opportunity_id)
    db.commit()
    db.refresh(opp)

    return {"status": "approved", "opportunity": opp}


# ─── Reject ───────────────────────────────────────────────────────────────────

@router.put("/{opportunity_id}/reject")
def reject_opportunity(
    opportunity_id: int,
    body: ModerationAction,
    db: Session = Depends(get_session),
    admin: User = Depends(get_current_admin_user),
):
    opp = db.get(Opportunity, opportunity_id)
    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")

    opp.submission_status = "rejected"
    opp.is_public = False
    opp.reviewed_by_admin_id = admin.id
    opp.reviewed_at = datetime.utcnow()
    opp.review_notes = body.review_notes

    db.add(opp)
    _log_moderation(db, admin, "reject", opportunity_id, f"reason={body.review_notes}")
    db.commit()

    return {"status": "rejected"}


# ─── Edit & Approve ──────────────────────────────────────────────────────────

@router.put("/{opportunity_id}/edit")
def edit_and_approve(
    opportunity_id: int,
    body: ModerationEdit,
    db: Session = Depends(get_session),
    admin: User = Depends(get_current_admin_user),
):
    opp = db.get(Opportunity, opportunity_id)
    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")

    # Apply edits
    update_data = body.dict(exclude_unset=True)
    review_notes = update_data.pop("review_notes", None)

    for key, val in update_data.items():
        setattr(opp, key, val)

    # Approve
    opp.submission_status = "approved"
    opp.is_public = True
    opp.reviewed_by_admin_id = admin.id
    opp.reviewed_at = datetime.utcnow()
    if review_notes:
        opp.review_notes = review_notes

    db.add(opp)
    _log_moderation(db, admin, "edit_approve", opportunity_id, f"fields_edited={list(update_data.keys())}")
    db.commit()
    db.refresh(opp)

    return {"status": "approved", "opportunity": opp}


# ─── Verify ───────────────────────────────────────────────────────────────────

@router.put("/{opportunity_id}/verify")
def verify_opportunity(
    opportunity_id: int,
    db: Session = Depends(get_session),
    admin: User = Depends(get_current_admin_user),
):
    opp = db.get(Opportunity, opportunity_id)
    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")

    opp.is_verified = True
    opp.reviewed_by_admin_id = admin.id
    opp.reviewed_at = datetime.utcnow()

    db.add(opp)
    _log_moderation(db, admin, "verify", opportunity_id)
    db.commit()
    db.refresh(opp)

    return {"status": "verified", "opportunity": opp}


# ─── Stats ────────────────────────────────────────────────────────────────────

@router.get("/stats")
def moderation_stats(
    db: Session = Depends(get_session),
    admin: User = Depends(get_current_admin_user),
):
    pending = db.exec(
        select(func.count()).where(Opportunity.submission_status == "pending")
    ).one()
    approved = db.exec(
        select(func.count()).where(Opportunity.submission_status == "approved")
    ).one()
    rejected = db.exec(
        select(func.count()).where(Opportunity.submission_status == "rejected")
    ).one()
    verified = db.exec(
        select(func.count()).where(Opportunity.is_verified == True)
    ).one()

    return {
        "pending": pending,
        "approved": approved,
        "rejected": rejected,
        "verified": verified,
        "total": pending + approved + rejected,
    }
