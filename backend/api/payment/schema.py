from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, List
from enum import Enum
from datetime import datetime
from decimal import Decimal

class PaymentType(str, Enum):
    ONLINE = "online"
    OFFLINE = "offline"

class PaymentMethod(str, Enum):
    CASH = "cash"
    CARD = "card"
    MOBILE = "mobile"

class PaymentStatus(str, Enum):
    PENDING = "pending"
    COMPLETED = "completed"
    REFUNDED = "refunded"

class OrderType(str, Enum):
    DINE_IN = "dine-in"
    TAKEAWAY = "takeaway"
    DELIVERY = "delivery"

class OrderStatus(str, Enum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    PREPARING = "preparing"
    SERVED = "served"
    CANCELLED = "cancelled"
    COMPLETED = "completed"

# ============ REQUEST SCHEMAS ============

class PaymentStatusUpdateRequest(BaseModel):
    status: PaymentStatus = Field(..., description="New payment status")
    transaction_id: Optional[str] = Field(None, description="Transaction ID for confirmation")

class PaymentConfirmRequest(BaseModel):
    transaction_id: str = Field(..., min_length=5, max_length=50, description="Payment transaction ID")

class RefundRequest(BaseModel):
    refund_amount: Optional[Decimal] = Field(None, description="Partial refund amount (full refund if not specified)")
    reason: str = Field(..., max_length=255, description="Reason for refund")

class CollectPaymentRequest(BaseModel):
    payment_method: Optional[PaymentMethod] = Field(None, description="Update payment method if different")
    transaction_id: Optional[str] = Field(None, description="Transaction ID for card/mobile payments")

# ============ RESPONSE SCHEMAS ============

class PaymentResponse(BaseModel):
    """Complete payment information response"""
    model_config = ConfigDict(from_attributes=True)
    
    payment_id: int  # ✅ Primary focus on payment_id
    order_id: int
    payment_type: PaymentType
    payment_method: PaymentMethod
    amount: Decimal
    payment_status: PaymentStatus
    transaction: Optional[str]
    created_at: datetime
    updated_at: datetime
    paid_by_user_name: Optional[str]
    customer_name: Optional[str]  # Will show "Name (Guest)" for guest orders
    guest_name: Optional[str]     # Original guest name if applicable
    table_number: Optional[str]
    order_type: OrderType
    order_status: OrderStatus

class PaymentListResponse(BaseModel):
    """Simplified payment information for lists"""
    payment_id: int  # ✅ Primary focus on payment_id
    order_id: int
    payment_type: PaymentType
    payment_method: PaymentMethod
    amount: Decimal
    payment_status: PaymentStatus
    transaction: Optional[str]
    created_at: datetime
    customer_name: Optional[str]  # Will show "Name (Guest)" for guest orders
    guest_name: Optional[str]     # Original guest name if applicable
    table_number: Optional[str]
    order_type: OrderType

class PaymentStatsResponse(BaseModel):
    """Payment statistics response"""
    pending: int = 0
    completed: int = 0
    refunded: int = 0
    total: int = 0
    total_revenue: Decimal = Decimal('0.00')

class PendingPaymentResponse(BaseModel):
    """Pending payment information for collection"""
    payment_id: int  # ✅ Primary focus on payment_id
    order_id: int
    amount: Decimal
    payment_method: PaymentMethod
    payment_type: PaymentType
    created_at: datetime
    customer_name: Optional[str]  # Will show "Name (Guest)" for guest orders
    guest_name: Optional[str]     # Original guest name if applicable
    table_number: Optional[str]
    order_type: OrderType

class MessageResponse(BaseModel):
    """Generic message response with payment_id"""
    message: str
    payment_id: Optional[int] = None  # ✅ Return payment_id in responses
    order_id: Optional[int] = None    # Keep order_id for reference
    timestamp: datetime = Field(default_factory=datetime.utcnow)
