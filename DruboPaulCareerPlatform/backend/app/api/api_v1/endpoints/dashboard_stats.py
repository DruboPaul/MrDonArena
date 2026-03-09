from typing import Any
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from app.api import deps
from app.db.session import get_session
from app.models.models import Application, User
from app.models.document_checklist import DocumentItem
from app.models.supervisor import Supervisor
from app.models.saved_links import SavedLink
from app.models.global_documents import GlobalDocument
from datetime import datetime, date, timedelta

router = APIRouter()


@router.get("/stats")
def get_dashboard_stats(
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    try:
        return _compute_stats(db, current_user)
    except Exception as e:
        raise HTTPException(status_code=500, detail="Dashboard stats unavailable. Please try again later.")


def _compute_stats(db: Session, current_user: User) -> Any:
    """
    PhD Application OS Dashboard Stats.
    """
    today = date.today()
    week_ahead = today + timedelta(days=7)

    # Get all user applications
    apps = db.exec(
        select(Application).where(Application.user_id == current_user.id)
    ).all()

    total_apps = len(apps)

    # Deadlines in next 7 days
    upcoming_deadlines = []
    for app in apps:
        if app.deadline:
            try:
                deadline_date = datetime.strptime(app.deadline, "%Y-%m-%d").date()
                days_left = (deadline_date - today).days
                if 0 <= days_left <= 7:
                    upcoming_deadlines.append({
                        "id": app.id,
                        "title": app.title,
                        "category": app.category,
                        "deadline": app.deadline,
                        "days_left": days_left,
                        "status": app.status,
                        "priority": app.priority,
                        "urgent": days_left <= 3,
                    })
            except (ValueError, TypeError):
                pass

    upcoming_deadlines.sort(key=lambda x: x["days_left"])

    # Incomplete applications (status not "Accepted" or "Rejected")
    incomplete_apps = [
        {
            "id": a.id,
            "title": a.title,
            "status": a.status,
            "priority": a.priority,
            "category": a.category,
        }
        for a in apps
        if a.status not in ("Accepted", "Rejected", "Withdrawn")
    ]

    # Upcoming interviews
    upcoming_interviews = []
    for app in apps:
        if app.interview_date:
            try:
                interview = datetime.strptime(app.interview_date, "%Y-%m-%d").date()
                days_until = (interview - today).days
                if days_until >= 0:
                    upcoming_interviews.append({
                        "id": app.id,
                        "title": app.title,
                        "interview_date": app.interview_date,
                        "days_until": days_until,
                    })
            except (ValueError, TypeError):
                pass

    upcoming_interviews.sort(key=lambda x: x["days_until"])

    # Document completion stats
    all_docs = []
    app_completion = {}
    for app in apps:
        docs = db.exec(
            select(DocumentItem).where(DocumentItem.application_id == app.id)
        ).all()
        if docs:
            ready = sum(1 for d in docs if d.status == "ready")
            pct = round((ready / len(docs)) * 100)
            app_completion[app.id] = pct
            all_docs.extend(docs)

    avg_completion = 0
    if app_completion:
        avg_completion = round(sum(app_completion.values()) / len(app_completion))

    total_docs = len(all_docs)
    ready_docs = sum(1 for d in all_docs if d.status == "ready")
    missing_docs = sum(1 for d in all_docs if d.status == "missing")

    # Supervisor stats
    supervisors = db.exec(
        select(Supervisor).where(Supervisor.user_id == current_user.id)
    ).all()

    awaiting_responses = 0
    follow_ups_due = 0
    try:
        awaiting_responses = sum(
            1 for s in supervisors if s.response_sentiment == "No Response"
        )
        for s in supervisors:
            try:
                if s.follow_up_due_date and s.response_sentiment != "Positive":
                    fud = s.follow_up_due_date
                    # Handle both string and date types safely
                    if isinstance(fud, str):
                        fud = datetime.strptime(fud, "%Y-%m-%d").date()
                    if fud <= today:
                        follow_ups_due += 1
            except (ValueError, TypeError, AttributeError):
                pass
    except Exception:
        pass

    # Weekly action priorities
    priorities = []
    if upcoming_deadlines:
        priorities.append(f"🔴 {len(upcoming_deadlines)} deadline(s) this week")
    if missing_docs > 0:
        priorities.append(f"📄 {missing_docs} document(s) still missing")
    if follow_ups_due > 0:
        priorities.append(f"📧 {follow_ups_due} supervisor follow-up(s) overdue")
    if upcoming_interviews:
        priorities.append(f"🎤 {len(upcoming_interviews)} upcoming interview(s)")
    if awaiting_responses > 0:
        priorities.append(f"⏳ {awaiting_responses} supervisor response(s) pending")

    # Link & Document counts
    total_saved_links = db.exec(
        select(SavedLink).where(SavedLink.user_id == current_user.id)
    ).all()
    
    total_global_docs = db.exec(
        select(GlobalDocument).where(GlobalDocument.user_id == current_user.id)
    ).all()

    return {
        "total_applications": total_apps,
        "total_saved_links": len(total_saved_links),
        "total_global_docs": len(total_global_docs),
        "upcoming_deadlines": upcoming_deadlines,
        "incomplete_apps_count": len(incomplete_apps),
        "incomplete_apps": incomplete_apps[:5],
        "upcoming_interviews": upcoming_interviews[:5],
        "avg_completion_pct": avg_completion,
        "document_stats": {
            "total": total_docs,
            "ready": ready_docs,
            "missing": missing_docs,
        },
        "supervisor_stats": {
            "total": len(supervisors),
            "awaiting_response": awaiting_responses,
            "follow_ups_due": follow_ups_due,
        },
        "weekly_priorities": priorities,
    }
