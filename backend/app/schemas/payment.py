from pydantic import BaseModel
from typing import Optional
from datetime import date


class MembershipCreate(BaseModel):
    member_id: str
    package_type: Optional[str] = None
    total_sessions: int
    price: Optional[float] = None
    start_date: date
    end_date: date


class MembershipResponse(BaseModel):
    id: str
    member_id: str
    package_type: Optional[str] = None
    total_sessions: int
    remaining_sessions: int
    current_session: int
    price: Optional[float] = None
    start_date: date
    end_date: date
    is_active: bool

    model_config = {"from_attributes": True}


class PaymentCreate(BaseModel):
    member_id: str
    membership_id: Optional[str] = None
    amount: float
    payment_method: Optional[str] = None
    payment_date: date
    memo: Optional[str] = None


class PaymentResponse(BaseModel):
    id: str
    member_id: str
    membership_id: Optional[str] = None
    amount: float
    payment_method: Optional[str] = None
    payment_date: date
    memo: Optional[str] = None

    model_config = {"from_attributes": True}
