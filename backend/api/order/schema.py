from pydantic import BaseModel, Field, field_validator, ConfigDict
from typing import List, Optional, Dict, Any
from enum import Enum
from datetime import datetime
from decimal import Decimal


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


# Request Schemas
class CheckoutRequest(BaseModel):
    order_type: OrderType
    payment_type: PaymentType
    payment_method: PaymentMethod
    table_id: Optional[int] = Field(None, description="Required for dine-in orders")
    delivery_address: Optional[str] = Field(None, max_length=255, description="Required for delivery orders")


class ConfirmOnlinePaymentRequest(BaseModel):
    transaction_id: str = Field(..., min_length=5, max_length=50, description="Payment transaction ID")


class OrderItemRequest(BaseModel):
    menu_item_id: int
    quantity: int = Field(..., ge=1, description="Quantity must be at least 1")


class WaiterOrderRequest(BaseModel):
    customer_id: Optional[str] = Field(None, description="Existing customer ID or null for guest")
    guest_name: Optional[str] = Field(None, description="Required if no customer_id")
    items: List[OrderItemRequest] = Field(..., description="Order items")
    order_type: OrderType
    payment_type: PaymentType
    payment_method: PaymentMethod
    table_id: Optional[int] = None
    delivery_address: Optional[str] = None
    transaction_id: Optional[str] = Field(None, description="Transaction ID if online payment already made")
    payment_made_instantly: bool = Field(False, description="True if customer paid during order placement")  # ✅ NEW FIELD

    @field_validator('guest_name')
    @classmethod
    def validate_customer_or_guest(cls, v, info):
        values = info.data
        customer_id = values.get('customer_id')
        
        # Clean up invalid customer_id values
        if customer_id in ['', 'string', 'null', None]:
            customer_id = None
        
        # Require either customer_id or guest_name
        if not customer_id and not v:
            raise ValueError("Either customer_id or guest_name must be provided")
        
        # If guest_name provided, customer_id should be None
        if v and customer_id:
            raise ValueError("Cannot provide both customer_id and guest_name")
        
        return v



# UPDATE REQUEST SCHEMAS (MISSING PARTS)
class OrderUpdateRequest(BaseModel):
    delivery_address: Optional[str] = Field(None, max_length=255)
    notes: Optional[str] = Field(None, max_length=500)
    order_type: Optional[OrderType] = None


class OrderItemsUpdateRequest(BaseModel):
    items: List[OrderItemRequest] = Field(..., description="New list of order items")


class OrderStatusUpdateRequest(BaseModel):
    status: OrderStatus
    notes: Optional[str] = Field(None, max_length=255)


class ChefStatusUpdateRequest(BaseModel):
    status: str = Field(..., pattern="^(preparing|served)$")
    notes: Optional[str] = Field(None, max_length=255)


class OrderCancelRequest(BaseModel):
    reason: Optional[str] = Field(None, max_length=255)


class ChefAssignmentRequest(BaseModel):
    chef_user_id: str = Field(..., description="Chef to assign to order")


class PaymentUpdateRequest(BaseModel):
    payment_status: PaymentStatus
    transaction_id: Optional[str] = None


class BulkOrderStatusRequest(BaseModel):
    order_ids: List[int] = Field(..., description="List of order IDs to update")
    status: OrderStatus
    notes: Optional[str] = None


class DeliveryUpdateRequest(BaseModel):
    address: str = Field(..., max_length=255)
    status: Optional[str] = Field(None, pattern="^(Pending|Out for Delivery|Delivered|Cancelled)$")
    delivery_time: Optional[datetime] = None


class SessionCheckoutRequest(BaseModel):
    """Customer adds cart to existing table session"""
    payment_type: PaymentType
    payment_method: PaymentMethod


class SessionOrderRequest(BaseModel):
    """Waiter adds order to existing table session"""
    customer_id: Optional[str] = Field(None, description="Existing customer ID or null for guest")
    guest_name: Optional[str] = Field(None, description="Required if no customer_id")
    items: List[OrderItemRequest] = Field(..., description="Order items")
    payment_type: PaymentType
    payment_method: PaymentMethod
    transaction_id: Optional[str] = Field(None, description="Transaction ID if online payment already made")

class CollectPaymentRequest(BaseModel):
    payment_method: Optional[PaymentMethod] = Field(None, description="Update payment method if different")
    transaction_id: Optional[str] = Field(None, description="Transaction ID for card/mobile payments")

# Response Schemas
class OrderItemResponse(BaseModel):
    item_id: int
    item_name: str
    quantity: int
    unit_price: Decimal
    total_price: Decimal


class PaymentInfoResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    payment_id: int
    payment_status: PaymentStatus
    payment_type: PaymentType
    payment_method: PaymentMethod
    amount: Decimal
    transaction: Optional[str] = None
    created_at: datetime
    updated_at: datetime


class OrderResponse(BaseModel):
    order_id: int
    order_type: OrderType
    order_status: OrderStatus
    created_at: datetime
    updated_at: datetime
    items: List[OrderItemResponse]
    payment: PaymentInfoResponse
    table_number: Optional[str] = None
    delivery_address: Optional[str] = None
    total_amount: Decimal
    customer_name: Optional[str] = None
    guest_name: Optional[str] = None
    chef_name: Optional[str] = None
    placed_by_name: Optional[str] = None
    approved_by_name: Optional[str] = None


class PendingOrderResponse(BaseModel):
    order_id: int
    order_type: OrderType
    order_status: OrderStatus
    total_amount: Decimal
    payment_type: PaymentType
    payment_method: PaymentMethod
    created_at: datetime
    message: str
    needs_confirmation: bool = False


class OrderListResponse(BaseModel):
    order_id: int
    order_type: OrderType
    order_status: OrderStatus
    created_at: datetime
    updated_at: datetime
    customer_name: Optional[str] = None
    guest_name: Optional[str] = None
    chef_name: Optional[str] = None
    table_number: Optional[str] = None
    total_amount: Decimal
    payment_status: PaymentStatus


class MessageResponse(BaseModel):
    message: str
    order_id: Optional[int] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)


# Dashboard Response Schemas
class OrderStatsResponse(BaseModel):
    pending: int = 0
    confirmed: int = 0
    preparing: int = 0
    served: int = 0
    completed: int = 0
    cancelled: int = 0
    total: int = 0


class RevenueStatsResponse(BaseModel):
    today_revenue: Decimal = Decimal('0.00')
    weekly_revenue: Decimal = Decimal('0.00')
    monthly_revenue: Decimal = Decimal('0.00')
    average_order_value: Decimal = Decimal('0.00')


class AdminDashboardResponse(BaseModel):
    order_stats: OrderStatsResponse
    revenue_stats: RevenueStatsResponse
    recent_orders: List[OrderListResponse]
    active_sessions: int = 0
    active_chefs: int = 0
    pending_approvals: int = 0


class ChefDashboardResponse(BaseModel):
    assigned_orders: OrderStatsResponse
    pending_orders: List[OrderListResponse]
    current_orders: List[OrderListResponse]
    completed_today: int = 0


class WaiterDashboardResponse(BaseModel):
    my_orders: OrderStatsResponse
    pending_approvals: List[OrderListResponse]
    active_tables: List[Dict[str, Any]]
    revenue_today: Decimal = Decimal('0.00')


class CustomerDashboardResponse(BaseModel):
    order_history: OrderStatsResponse
    recent_orders: List[OrderListResponse]
    pending_payments: List[PendingOrderResponse]
    favorite_items: List[Dict[str, Any]] = []


class SessionInfoResponse(BaseModel):
    session_id: int
    table_id: int
    table_no: str
    start_time: datetime
    is_active: bool
    total_orders: int
    session_orders: List[OrderListResponse]


class SessionOrderResponse(BaseModel):
    order_id: int
    session_id: int
    message: str
    needs_confirmation: bool = False

class PendingPaymentOrderResponse(BaseModel):
    order_id: int
    order_type: OrderType
    order_status: OrderStatus
    created_at: datetime
    customer_name: Optional[str] = None
    table_number: Optional[str] = None
    total_amount: Decimal
    payment_method: PaymentMethod
    payment_type: PaymentType