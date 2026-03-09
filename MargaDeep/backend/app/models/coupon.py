from __future__ import annotations
from datetime import datetime
from typing import Optional
from sqlmodel import SQLModel, Field

class Coupon(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    code: str = Field(unique=True, index=True)
    duration_months: int = Field(default=1)  # 1, 2, 3, 6
    target_user_email: Optional[str] = Field(default=None, index=True) # If set, only this email can redeem
    is_used: bool = Field(default=False)
    used_by_id: Optional[int] = Field(default=None)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    used_at: Optional[datetime] = None
