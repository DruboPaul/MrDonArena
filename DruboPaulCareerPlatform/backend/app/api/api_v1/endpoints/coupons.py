from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from datetime import datetime, timedelta
from typing import Optional
from app.db.session import get_session
from app.api import deps
from app.models.models import User
from app.models.coupon import Coupon
from pydantic import BaseModel

router = APIRouter()

class CouponRedeemRequest(BaseModel):
    code: str

@router.post("/redeem")
def redeem_coupon(
    request: CouponRedeemRequest,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user)
):
    # Find coupon
    statement = select(Coupon).where(Coupon.code == request.code)
    coupon = db.exec(statement).first()
    
    if not coupon:
        raise HTTPException(status_code=404, detail="Invalid coupon code.")
    
    if coupon.is_used:
        raise HTTPException(status_code=400, detail="Coupon already used.")
    
    # Check if targeted
    if coupon.target_user_email and coupon.target_user_email.lower() != current_user.email.lower():
        raise HTTPException(status_code=403, detail="This coupon is not for your account.")
    
    # Calculate new subscription end
    # If user already has a sub, extend it. Otherwise, start from now.
    start_date = current_user.subscription_end if current_user.subscription_end and current_user.subscription_end > datetime.utcnow() else datetime.utcnow()
    
    new_end = start_date + timedelta(days=30 * coupon.duration_months)
    
    # Update user
    current_user.tier = "Premium"
    current_user.subscription_end = new_end
    
    # Mark coupon as used
    coupon.is_used = True
    coupon.used_by_id = current_user.id
    coupon.used_at = datetime.utcnow()
    
    db.add(current_user)
    db.add(coupon)
    db.commit()
    
    return {
        "status": "success",
        "detail": f"Subscription upgraded to Premium until {new_end.strftime('%Y-%m-%d')}",
        "new_tier": "Premium",
        "expires_at": new_end
    }

# Admin only generation endpoint
@router.post("/generate", dependencies=[Depends(deps.get_current_user)]) # Basic check, ideally check is_admin
def generate_coupon(
    duration: int,
    target_email: Optional[str] = None,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user)
):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
        
    import secrets
    import string
    
    # Generate random 8-char code
    alphabet = string.ascii_uppercase + string.digits
    code = "MD-" + ''.join(secrets.choice(alphabet) for i in range(8))
    
    new_coupon = Coupon(
        code=code,
        duration_months=duration,
        target_user_email=target_email
    )
    
    db.add(new_coupon)
    db.commit()
    db.refresh(new_coupon)
    
    return new_coupon

@router.delete("/{id}", dependencies=[Depends(deps.get_current_user)])
def delete_coupon(
    id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user)
):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
        
    coupon = db.get(Coupon, id)
    if not coupon:
        raise HTTPException(status_code=404, detail="Coupon not found")
        
    db.delete(coupon)
    db.commit()
    return {"status": "success", "detail": "Coupon deleted"}

@router.get("/", response_model=list[Coupon], dependencies=[Depends(deps.get_current_user)])
def list_coupons(
    db: Session = Depends(get_session),
    current_user: User = Depends(deps.get_current_user)
):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
        
    return db.exec(select(Coupon).order_by(Coupon.created_at.desc())).all()
