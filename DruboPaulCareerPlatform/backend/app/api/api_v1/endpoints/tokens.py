from typing import Any, List, Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Body
from sqlmodel import Session, select
from app.api import deps
from app.models.models import User, TokenPackage, TokenPurchase
from pydantic import BaseModel
import uuid

router = APIRouter()

class TokenPackageCreate(BaseModel):
    name: str
    token_count: int
    price_bdt: float

class TokenPackageUpdate(BaseModel):
    name: Optional[str] = None
    token_count: Optional[int] = None
    price_bdt: Optional[float] = None
    is_active: Optional[bool] = None

class PurchaseRequest(BaseModel):
    package_id: int

@router.get("/packages", response_model=List[TokenPackage])
def read_token_packages(
    skip: int = 0,
    limit: int = 100,
    active_only: bool = True,
    db: Session = Depends(deps.get_session),
) -> Any:
    """
    List available token packages.
    """
    query = select(TokenPackage)
    if active_only:
        query = query.where(TokenPackage.is_active == True)
        
    packages = db.exec(query.offset(skip).limit(limit)).all()
    return packages

@router.get("/balance")
def read_token_balance(
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Get current user's token balance.
    """
    return {"token_balance": current_user.token_balance}

@router.post("/purchase")
def purchase_tokens(
    *,
    db: Session = Depends(deps.get_session),
    purchase_in: PurchaseRequest,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Purchase a token package (Mock Payment).
    """
    package = db.get(TokenPackage, purchase_in.package_id)
    if not package:
        raise HTTPException(status_code=404, detail="Package not found")
        
    if not package.is_active:
        raise HTTPException(status_code=400, detail="Package is not active")
        
    # Mock Payment Logic
    transaction_id = str(uuid.uuid4())
    
    # Create purchase record
    purchase = TokenPurchase(
        user_id=current_user.id,
        package_id=package.id,
        tokens_purchased=package.token_count,
        amount_paid=package.price_bdt,
        transaction_id=transaction_id,
        status="Completed"
    )
    
    # Update user balance
    current_user.token_balance += package.token_count
    
    db.add(purchase)
    db.add(current_user)
    db.commit()
    
    return {"message": "Purchase successful", "new_balance": current_user.token_balance, "transaction_id": transaction_id}

@router.get("/history", response_model=List[TokenPurchase])
def read_purchase_history(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(deps.get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    View your token purchase history.
    """
    logs = db.exec(
        select(TokenPurchase)
        .where(TokenPurchase.user_id == current_user.id)
        .offset(skip)
        .limit(limit)
    ).all()
    return logs
