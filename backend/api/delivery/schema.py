from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, List
from enum import Enum
from datetime import datetime

class DeliveryStatus(str, Enum):
    PENDING = "Pending"
    OUT_FOR_DELIVERY = "Out for Delivery"
    DELIVERED = "Delivered"
    CANCELLED = "Cancelled"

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

class DeliveryUpdateRequest(BaseModel):
    address: Optional[str] = Field(None, max_length=255, description="Delivery address")
    status: Optional[DeliveryStatus] = Field(None, description="Delivery status")
    delivery_time: Optional[datetime] = Field(None, description="Estimated/actual delivery time")

class DeliveryCancelRequest(BaseModel):
    reason: str = Field(..., max_length=255, description="Reason for cancellation")

# ============ RESPONSE SCHEMAS ============

class DeliveryResponse(BaseModel):
    """Complete delivery information response"""
    model_config = ConfigDict(from_attributes=True)
    
    order_id: int
    address: str
    status: DeliveryStatus
    delivery_time: Optional[datetime]
    customer_name: Optional[str]  # Will show "Name (Guest)" for guest orders
    guest_name: Optional[str]     # Original guest name if applicable
    order_status: OrderStatus
    order_type: OrderType
    created_at: datetime
    updated_at: datetime
    placed_by_name: Optional[str]

class DeliveryListResponse(BaseModel):
    """Simplified delivery information for lists"""
    order_id: int
    address: str
    status: DeliveryStatus
    delivery_time: Optional[datetime]
    customer_name: Optional[str]  # Will show "Name (Guest)" for guest orders
    guest_name: Optional[str]     # Original guest name if applicable
    order_status: OrderStatus
    created_at: datetime

class DeliveryStatsResponse(BaseModel):
    """Delivery statistics response"""
    Pending: int = 0
    Out_for_Delivery: int = Field(0, alias="Out for Delivery")
    Delivered: int = 0
    Cancelled: int = 0
    total: int = 0

class PendingDeliveryResponse(BaseModel):
    """Pending delivery information for management"""
    order_id: int
    address: str
    status: DeliveryStatus
    delivery_time: Optional[datetime]
    customer_name: Optional[str]  # Will show "Name (Guest)" for guest orders
    guest_name: Optional[str]     # Original guest name if applicable
    created_at: datetime

class MessageResponse(BaseModel):
    """Generic message response with order_id"""
    message: str
    order_id: Optional[int] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)
