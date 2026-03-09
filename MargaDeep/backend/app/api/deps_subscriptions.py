from fastapi import HTTPException, Depends
from sqlmodel import Session, select
from app.api.deps import get_current_user, get_session
from app.models.models import User, SubscriptionPlan
from app.models.academic import University
from app.models.job import Job

def check_subscription_limit(
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """
    Dependency to check if user has reached their plan's limit.
    Queries the dynamic SubscriptionPlan table.
    """
    # 1. Get User's Plan
    plan_name = current_user.tier 
    if not plan_name:
        plan_name = "Free" # Default fallback
        
    plan = session.get(SubscriptionPlan, plan_name)
    
    if not plan:
        # If plan deleted by admin, fallback to safe defaults (Free)
        limit = 5
    else:
        limit = plan.max_applications

    # 2. Check Limit (if not unlimited)
    if limit != -1:
        from sqlalchemy import func
        # Optimized COUNT queries to prevent memory exhaustion
        uni_count = session.exec(select(func.count()).select_from(University).where(University.user_id == current_user.id)).one()
        job_count = session.exec(select(func.count()).select_from(Job).where(Job.user_id == current_user.id, Job.job_type != "Govt")).one()
        
        total_active_apps = uni_count + job_count
        
        if total_active_apps >= limit:
            raise HTTPException(
                status_code=403,
                detail=f"Plan Limit Reached! Your '{plan_name}' plan allows max {limit} items. Upgrade to add more."
            )
    
    return True
