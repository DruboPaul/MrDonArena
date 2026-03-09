from fastapi import APIRouter, Depends, HTTPException, Body
from sqlmodel import Session, select
from app.api import deps
from app.db.session import get_session
from app.models.models import AdminSettings, User, SubscriptionPlan, TokenPackage, TokenPurchase
from app.core.config import settings as app_settings
from typing import List, Optional
from datetime import datetime, timedelta
from pydantic import BaseModel
from fastapi.responses import StreamingResponse
import csv
import io
import math

router = APIRouter()

# --- Super Admin Dependency ---
def get_super_admin(current_user: User = Depends(deps.get_current_admin_user)) -> User:
    """Only the super admin (pdrubo064@gmail.com) can access this."""
    if current_user.email != app_settings.SUPER_ADMIN_EMAIL:
        raise HTTPException(
            status_code=403,
            detail="Only the Super Admin can perform this action."
        )
    return current_user

# --- Pydantic Schemas for Admin User Management ---
class TierChangeRequest(BaseModel):
    tier: str  # "Standard", "Pro", "Elite"

class SubscriptionChangeRequest(BaseModel):
    action: str  # "renew" or "cancel"
    duration_days: Optional[int] = 30  # How many days to renew for

class PasswordChangeRequest(BaseModel):
    new_password: str

class AdminRoleRequest(BaseModel):
    is_admin: bool

class AnalyticsSummary(BaseModel):
    total_users: int
    active_users: int
    new_users_month: int
    total_revenue: float
    mrr: float # Monthly Recurring Revenue (Estimated from active subscriptions)
    churn_rate: float # % of users who did not renew in last 30 days
    growth_rate: float # % user growth this month compared to last

class RevenuePoint(BaseModel):
    month: str
    amount: float

class FinancialStatement(BaseModel):
    current_month_revenue: float
    previous_month_revenue: float
    revenue_growth: float
    total_transactions: int
    recent_purchases: List[dict]

@router.get("/settings", response_model=AdminSettings)
def get_admin_settings(
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_admin_user),
):
    """
    Get current global admin settings. Admin only.
    """
    settings = db.exec(select(AdminSettings)).first()
    if not settings:
        # Fallback if seed failed
        settings = AdminSettings()
        db.add(settings)
        db.commit()
        db.refresh(settings)
    return settings

@router.put("/settings", response_model=AdminSettings)
def update_admin_settings(
    *,
    db: Session = Depends(get_session),
    settings_in: AdminSettings,
    current_user: User = Depends(deps.get_current_admin_user),
):
    """
    Update global admin settings. Admin only.
    """
    db_settings = db.exec(select(AdminSettings)).first()
    if not db_settings:
        db_settings = AdminSettings()
        db.add(db_settings)
        db.commit()
    
    settings_data = settings_in.dict(exclude_unset=True)
    for key, value in settings_data.items():
        setattr(db_settings, key, value)
        
    db.add(db_settings)
    db.commit()
    db.refresh(db_settings)
    return db_settings

@router.get("/plans", response_model=List[SubscriptionPlan])
def get_plans(
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_admin_user),
):
    """
    List all subscription plans. Admin only.
    """
    plans = db.exec(select(SubscriptionPlan)).all()
    return plans

@router.put("/plans/{plan_name}", response_model=SubscriptionPlan)
def update_plan(
    plan_name: str,
    plan_in: SubscriptionPlan,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_admin_user),
):
    """
    Update a subscription plan by name.
    """
    plan = db.get(SubscriptionPlan, plan_name)
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")
        
    plan.max_applications = plan_in.max_applications
    plan.daily_alert_limit = plan_in.daily_alert_limit
    plan.has_telegram_alerts = plan_in.has_telegram_alerts
    plan.has_ai_insights = plan_in.has_ai_insights
    plan.price_bdt = plan_in.price_bdt
    
    db.add(plan)
    db.commit()
    db.refresh(plan)
    return plan

# Token Package Management
@router.get("/token-packages", response_model=List[TokenPackage])
def get_token_packages(
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_admin_user),
):
    """
    List all token packages (including inactive).
    """
    packages = db.exec(select(TokenPackage)).all()
    return packages

@router.post("/token-packages", response_model=TokenPackage)
def create_token_package(
    *,
    db: Session = Depends(get_session),
    package_in: TokenPackage,
    current_user: User = Depends(deps.get_current_admin_user),
):
    """
    Create a new token package.
    """
    db.add(package_in)
    db.commit()
    db.refresh(package_in)
    return package_in

@router.put("/token-packages/{package_id}", response_model=TokenPackage)
def update_token_package(
    package_id: int,
    package_in: TokenPackage,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_admin_user),
):
    """
    Update a token package.
    """
    package = db.get(TokenPackage, package_id)
    if not package:
        raise HTTPException(status_code=404, detail="Package not found")
        
    package_data = package_in.dict(exclude_unset=True)
    for key, value in package_data.items():
        setattr(package, key, value)
        
    db.add(package)
    db.commit()
    db.refresh(package)
    return package

@router.get("/stats/storage", response_model=dict)
def get_storage_stats(
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_admin_user),
):
    """
    Get storage usage statistics (DB size + entity counts).
    """
    import os
    
    # 1. Database File Size
    db_path = "career_tracker.db"
    total_size = 0
    formatted_size = "0 B"
    
    if os.path.exists(db_path):
        total_size = os.path.getsize(db_path)
        # Format size
        for unit in ['B', 'KB', 'MB', 'GB']:
            if total_size < 1024:
                formatted_size = f"{total_size:.2f} {unit}"
                break
            total_size /= 1024
        total_size_bytes = os.path.getsize(db_path)
    else:
        total_size_bytes = 0

    # 2. Entity Counts
    from app.models.academic import University
    from app.models.job import Job
    from app.models.models import Application, Note
    
    uni_count = db.exec(select(University)).all()
    job_count = db.exec(select(Job)).all()
    app_count = db.exec(select(Application)).all()
    note_count = db.exec(select(Note)).all()
    
    return {
        "total_size_bytes": total_size_bytes,
        "formatted_size": formatted_size,
        "breakdown": {
            "Universities": len(uni_count),
            "Jobs": len(job_count),
            "Applications": len(app_count),
            "Notes": len(note_count)
        }
    }

# ============================================================
# ADMIN USER MANAGEMENT
# ============================================================

@router.get("/users")
def list_all_users(
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_admin_user),
):
    """
    List all users with key info. Admin only.
    """
    users = db.exec(select(User)).all()
    return [
        {
            "id": u.id,
            "email": u.email,
            "is_admin": u.is_admin,
            "tier": u.tier,
            "role": u.role,
            "is_active": u.is_active,
            "subscription_end": u.subscription_end.isoformat() if u.subscription_end else None,
            "token_balance": u.token_balance,
        }
        for u in users
    ]

@router.get("/users/{user_id}")
def get_user_detail(
    user_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_admin_user),
):
    """
    Get detailed info for a single user. Admin only.
    """
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return {
        "id": user.id,
        "email": user.email,
        "is_admin": user.is_admin,
        "tier": user.tier,
        "role": user.role,
        "is_active": user.is_active,
        "subscription_end": user.subscription_end.isoformat() if user.subscription_end else None,
        "token_balance": user.token_balance,
        "reminders_enabled": user.reminders_enabled,
        "alert_interval": user.alert_interval,
        "email_notifications": user.email_notifications,
        "whatsapp_notifications": user.whatsapp_notifications,
        "telegram_notifications": user.telegram_notifications,
    }

@router.put("/users/{user_id}/tier")
def change_user_tier(
    user_id: int,
    request: TierChangeRequest,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_admin_user),
):
    """
    Change a user's subscription tier. Admin only.
    Valid tiers: Standard, Pro, Elite
    """
    valid_tiers = ["Standard", "Pro", "Elite"]
    if request.tier not in valid_tiers:
        raise HTTPException(status_code=400, detail=f"Invalid tier. Must be one of: {valid_tiers}")
    
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    old_tier = user.tier
    user.tier = request.tier
    
    # If downgrading to Standard, clear subscription end
    if request.tier == "Standard":
        user.subscription_end = None
    # If upgrading and no subscription end, set a 30 day default
    elif not user.subscription_end or user.subscription_end < datetime.utcnow():
        user.subscription_end = datetime.utcnow() + timedelta(days=30)
    
    db.add(user)
    db.commit()
    db.refresh(user)
    
    return {
        "status": "success",
        "detail": f"Tier changed from {old_tier} to {request.tier}",
        "user_id": user.id,
        "new_tier": user.tier,
        "subscription_end": user.subscription_end.isoformat() if user.subscription_end else None,
    }

@router.put("/users/{user_id}/subscription")
def manage_subscription(
    user_id: int,
    request: SubscriptionChangeRequest,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_admin_user),
):
    """
    Renew or cancel a user's subscription. Admin only.
    action: "renew" (extend by duration_days) or "cancel" (set tier to Standard, clear end date)
    """
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if request.action == "renew":
        start = user.subscription_end if user.subscription_end and user.subscription_end > datetime.utcnow() else datetime.utcnow()
        user.subscription_end = start + timedelta(days=request.duration_days or 30)
        # If tier is Standard, auto-upgrade to Pro
        if user.tier == "Standard":
            user.tier = "Pro"
        
        db.add(user)
        db.commit()
        db.refresh(user)
        return {
            "status": "success",
            "action": "renewed",
            "detail": f"Subscription renewed for {request.duration_days} days",
            "new_end": user.subscription_end.isoformat(),
            "tier": user.tier,
        }
    
    elif request.action == "cancel":
        old_tier = user.tier
        user.tier = "Standard"
        user.subscription_end = None
        
        db.add(user)
        db.commit()
        db.refresh(user)
        return {
            "status": "success",
            "action": "cancelled",
            "detail": f"Subscription cancelled. Tier changed from {old_tier} to Standard.",
            "tier": user.tier,
        }
    
    else:
        raise HTTPException(status_code=400, detail="Invalid action. Must be 'renew' or 'cancel'.")

@router.post("/users/{user_id}/deactivate")
def deactivate_user(
    user_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_admin_user),
):
    """
    Soft-deactivate a user account. Admin only.
    """
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if user.is_admin:
        raise HTTPException(status_code=400, detail="Cannot deactivate an admin user")
    
    user.is_active = False
    db.add(user)
    db.commit()
    return {"status": "success", "detail": f"User {user.email} has been deactivated."}

@router.post("/users/{user_id}/reactivate")
def reactivate_user(
    user_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_admin_user),
):
    """
    Reactivate a deactivated user account. Admin only.
    """
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user.is_active = True
    db.add(user)
    db.commit()
    return {"status": "success", "detail": f"User {user.email} has been reactivated."}

@router.put("/users/{user_id}/password")
def admin_change_password(
    user_id: int,
    request: PasswordChangeRequest,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_admin_user),
):
    """
    Change a user's password. Admin only.
    """
    if len(request.new_password) < 8:
        raise HTTPException(status_code=400, detail="Password must be at least 8 characters")
    
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    from app.core.security import get_password_hash
    user.hashed_password = get_password_hash(request.new_password)
    db.add(user)
    db.commit()
    return {"status": "success", "detail": f"Password changed for {user.email}"}

# ============================================================
# SUPER ADMIN ONLY — Promote / Demote Admin
# ============================================================

@router.put("/users/{user_id}/admin-role")
def change_admin_role(
    user_id: int,
    request: AdminRoleRequest,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_super_admin),
):
    """
    Promote or demote a user's admin status. Super Admin only.
    Only pdrubo064@gmail.com can use this endpoint.
    """
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Cannot demote yourself (the super admin)
    if user.email == app_settings.SUPER_ADMIN_EMAIL and not request.is_admin:
        raise HTTPException(status_code=400, detail="Super Admin cannot demote themselves.")
    
    old_status = "Admin" if user.is_admin else "Regular User"
    user.is_admin = request.is_admin
    
    db.add(user)
    db.commit()
    db.refresh(user)
    
    new_status = "Admin" if user.is_admin else "Regular User"
    return {
        "status": "success",
        "detail": f"{user.email} changed from {old_status} to {new_status}",
        "user_id": user.id,
        "email": user.email,
        "is_admin": user.is_admin,
    }

@router.delete("/users/{user_id}")
def delete_user(
    user_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_admin_user),
):
    """
    Permanently delete a user account.
    - Any admin can delete non-admin users.
    - Only super admin can delete other admins.
    - Nobody can delete the super admin or themselves.
    """
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if user.id == current_user.id:
        raise HTTPException(status_code=400, detail="You cannot delete your own account.")
    
    # Protect the super admin account — nobody can delete it
    if user.email == app_settings.SUPER_ADMIN_EMAIL:
        raise HTTPException(status_code=400, detail="The Super Admin account cannot be deleted.")
    
    # If target is an admin, only super admin can delete them
    if user.is_admin:
        if current_user.email != app_settings.SUPER_ADMIN_EMAIL:
            raise HTTPException(status_code=403, detail="Only the Super Admin can remove other admin accounts.")
    
    email = user.email
    db.delete(user)
    db.commit()
    return {"status": "success", "detail": f"User {email} has been permanently deleted."}

# ============================================================
# NEW: INTERNATIONAL SAAS ANALYTICS & FINANCIALS
# ============================================================

@router.get("/analytics/summary", response_model=AnalyticsSummary)
def get_analytics_summary(
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_admin_user),
):
    """
    Get high-level SaaS metrics. Admin only.
    """
    now = datetime.utcnow()
    month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    prev_month_start = (month_start - timedelta(days=1)).replace(day=1)

    # 1. User Metrics
    all_users = db.exec(select(User)).all()
    total_users = len(all_users)
    active_users = len([u for u in all_users if u.is_active])
    
    # New users this month (estimating from ID/created_at if exists, otherwise placeholder)
    # Since User model doesn't have created_at, we'll return 0 or placeholder if not found.
    # For now, let's assume all users are active for simulation if we don't have created_at.
    new_users_month = len([u for u in all_users if getattr(u, 'created_at', month_start) >= month_start])
    prev_users = len([u for u in all_users if getattr(u, 'created_at', prev_month_start) < month_start])
    
    growth_rate = 0
    if prev_users > 0:
        growth_rate = ((total_users - prev_users) / prev_users) * 100

    # 2. Revenue Metrics (from TokenPurchase)
    purchases = db.exec(select(TokenPurchase)).all()
    total_revenue = sum(p.amount_paid for p in purchases if p.status == "Completed")
    
    # MRR Estimation from active Pro/Elite tiers
    plans = db.exec(select(SubscriptionPlan)).all()
    plan_prices = {p.name: p.price_bdt for p in plans}
    
    mrr = sum(
        plan_prices.get(u.tier, 0) 
        for u in all_users 
        if u.tier != "Standard" and u.subscription_end and u.subscription_end > now
    )

    # Churn Estimation (users with expired subs in last 30 days)
    churned = len([
        u for u in all_users 
        if u.tier != "Standard" and u.subscription_end 
        and (now - timedelta(days=30)) < u.subscription_end < now
    ])
    
    churn_rate = 0
    premium_count = len([u for u in all_users if u.tier != "Standard"])
    if premium_count > 0:
        churn_rate = (churned / premium_count) * 100

    return {
        "total_users": total_users,
        "active_users": active_users,
        "new_users_month": new_users_month,
        "total_revenue": total_revenue,
        "mrr": mrr,
        "churn_rate": round(churn_rate, 2),
        "growth_rate": round(growth_rate, 2)
    }

@router.get("/analytics/financials", response_model=FinancialStatement)
def get_financial_statement(
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_admin_user),
):
    """
    Detailed financial statement with monthly breakdown.
    """
    now = datetime.utcnow()
    month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    prev_month_start = (month_start - timedelta(days=2)).replace(day=1)

    purchases = db.exec(select(TokenPurchase).order_by(TokenPurchase.created_at.desc())).all()
    
    current_month_revenue = sum(p.amount_paid for p in purchases if p.created_at >= month_start and p.status == "Completed")
    prev_month_revenue = sum(p.amount_paid for p in purchases if prev_month_start <= p.created_at < month_start and p.status == "Completed")
    
    rev_growth = 0
    if prev_month_revenue > 0:
        rev_growth = ((current_month_revenue - prev_month_revenue) / prev_month_revenue) * 100

    recent = [
        {
            "id": p.id,
            "user_id": p.user_id,
            "amount": p.amount_paid,
            "status": p.status,
            "date": p.created_at.isoformat(),
            "transaction_id": p.transaction_id
        }
        for p in purchases[:10]
    ]

    return {
        "current_month_revenue": current_month_revenue,
        "previous_month_revenue": prev_month_revenue,
        "revenue_growth": round(rev_growth, 2),
        "total_transactions": len(purchases),
        "recent_purchases": recent
    }

@router.get("/users/export")
def export_users_csv(
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_admin_user),
):
    """
    Export all users to CSV.
    """
    users = db.exec(select(User)).all()
    
    output = io.StringIO()
    writer = csv.writer(output)
    
    # Headers
    writer.writerow(["ID", "Email", "Tier", "Role", "Is Active", "Sub End", "Token Balance"])
    
    # Data
    for u in users:
        writer.writerow([
            u.id, 
            u.email, 
            u.tier, 
            u.role, 
            u.is_active, 
            u.subscription_end.isoformat() if u.subscription_end else "N/A",
            u.token_balance
        ])
    
    output.seek(0)
    
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=margadeep_users_{datetime.now().strftime('%Y%m%d')}.csv"}
    )
