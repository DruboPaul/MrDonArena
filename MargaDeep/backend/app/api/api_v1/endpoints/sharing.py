from typing import Any, List, Optional
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from app.api import deps
from app.models.models import User
from app.models.sharing import DataShareKey, DataShareLog
import secrets
from pydantic import BaseModel

router = APIRouter()

class ShareKeyCreate(BaseModel):
    name: str
    shared_fields: dict
    token_cost: int = 1
    max_uses: Optional[int] = None
    expires_in_days: Optional[int] = 30

class ShareKeyRead(BaseModel):
    id: int
    key_string: str
    name: str
    shared_fields: dict
    token_cost: int
    current_uses: int
    expires_at: Optional[datetime]
    is_active: bool

class RedeemRequest(BaseModel):
    key_string: str

class SharedDataResponse(BaseModel):
    owner_email: str
    data: dict

@router.post("/keys", response_model=ShareKeyRead)
def create_share_key(
    *,
    db: Session = Depends(deps.get_session),
    key_in: ShareKeyCreate,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Create a new data sharing key.
    """
    # Generate unique key string
    key_string = secrets.token_urlsafe(12)
    
    expires_at = None
    if key_in.expires_in_days:
        expires_at = datetime.utcnow() + timedelta(days=key_in.expires_in_days)
        
    share_key = DataShareKey(
        owner_id=current_user.id,
        key_string=key_string,
        name=key_in.name,
        shared_fields=key_in.shared_fields,
        token_cost=key_in.token_cost,
        max_uses=key_in.max_uses,
        expires_at=expires_at
    )
    
    db.add(share_key)
    db.commit()
    db.refresh(share_key)
    return share_key

@router.get("/keys", response_model=List[ShareKeyRead])
def read_my_keys(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(deps.get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    List keys owned by current user.
    """
    keys = db.exec(
        select(DataShareKey)
        .where(DataShareKey.owner_id == current_user.id)
        .offset(skip)
        .limit(limit)
    ).all()
    return keys

@router.post("/redeem", response_model=SharedDataResponse)
def redeem_key(
    *,
    db: Session = Depends(deps.get_session),
    redeem_in: RedeemRequest,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Redeem a share key to access data. Costs tokens.
    """
    # 1. Find key
    key = db.exec(select(DataShareKey).where(DataShareKey.key_string == redeem_in.key_string)).first()
    if not key:
        raise HTTPException(status_code=404, detail="Invalid share key")
        
    # 2. Check validity
    if not key.is_active:
        raise HTTPException(status_code=400, detail="Key is inactive")
        
    if key.expires_at and key.expires_at < datetime.utcnow():
        raise HTTPException(status_code=400, detail="Key has expired")
        
    if key.max_uses and key.current_uses >= key.max_uses:
        raise HTTPException(status_code=400, detail="Key usage limit reached")
        
    # 3. Check token balance
    if current_user.token_balance < key.token_cost:
        raise HTTPException(status_code=402, detail=f"Insufficient tokens. Need {key.token_cost}, have {current_user.token_balance}")
        
    # 4. Process transaction
    current_user.token_balance -= key.token_cost
    key.current_uses += 1
    
    log = DataShareLog(
        key_id=key.id,
        requester_id=current_user.id,
        tokens_spent=key.token_cost
    )
    
    db.add(current_user)
    db.add(key)
    db.add(log)
    db.commit()
    
    # 5. Fetch and return real data based on shared_fields
    owner = db.get(User, key.owner_id)
    
    # Import models needed for data fetch
    from app.models.academic import University
    from app.models.job import Job
    
    result_data = {}
    shared = key.shared_fields  # e.g. {"universities": true, "jobs": true, "email": true}
    
    if shared.get("email"):
        result_data["email"] = owner.email
    if shared.get("tier"):
        result_data["tier"] = owner.tier
    if shared.get("role"):
        result_data["role"] = owner.role
    
    if shared.get("universities"):
        unis = db.exec(select(University).where(University.user_id == owner.id)).all()
        result_data["universities"] = [
            {"name": u.name, "country": u.country, "status": u.status, "deadline": u.application_deadline}
            for u in unis
        ]
    
    if shared.get("jobs"):
        jobs = db.exec(select(Job).where(Job.user_id == owner.id)).all()
        result_data["jobs"] = [
            {"title": j.title, "status": j.status, "deadline": str(j.deadline) if j.deadline else None}
            for j in jobs
        ]
    
    return SharedDataResponse(
        owner_email=owner.email,
        data=result_data
    )

@router.get("/history", response_model=List[DataShareLog])
def read_access_history(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(deps.get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    View usage history of YOUR keys (who accessed your data).
    """
    # Find all keys owned by user
    user_key_ids = select(DataShareKey.id).where(DataShareKey.owner_id == current_user.id)
    
    logs = db.exec(
        select(DataShareLog)
        .where(DataShareLog.key_id.in_(user_key_ids))
        .offset(skip)
        .limit(limit)
    ).all()
    return logs
