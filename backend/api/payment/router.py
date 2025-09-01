from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional

from core.security import customers_only, service_staff, admin_or_manager, any_authenticated_user
from api.auth.schema import JwtPayload_Customer, JwtPayload_Employee
from core.database import get_session

from crud.payment import (
    get_payment_by_payment_id,
    get_payment_by_order_id,
    get_payments_by_role,
    update_payment_status_by_payment_id,
    update_payment_status_by_order_id,
    confirm_payment_by_payment_id,
    confirm_payment_by_order_id,
    process_refund_by_payment_id,
    get_payment_stats,
    get_pending_payments
)

from api.payment.schema import (
    PaymentStatusUpdateRequest,
    PaymentConfirmRequest,
    RefundRequest,
    CollectPaymentRequest,
    PaymentResponse,
    PaymentListResponse,
    PaymentStatsResponse,
    PendingPaymentResponse,
    MessageResponse
)

router = APIRouter(prefix="/payments", tags=["Payment Management"])

# ============ READ OPERATIONS ============

@router.get("/payment/{payment_id}", response_model=PaymentResponse, summary="Get payment by payment ID")
async def get_payment_by_id_endpoint(
    payment_id: int,
    current_user = Depends(any_authenticated_user),
    db: AsyncSession = Depends(get_session)
):
    """Get detailed payment information by payment_id (PRIMARY ENDPOINT)"""
    user_type = "customer" if isinstance(current_user, JwtPayload_Customer) else "employee"
    payment_details = await get_payment_by_payment_id(db, payment_id, current_user.sub, user_type)
    
    if not payment_details:
        raise HTTPException(status_code=404, detail="Payment not found or access denied")
    
    return PaymentResponse(**payment_details)

@router.get("/order/{order_id}", response_model=PaymentResponse, summary="Get payment by order ID")
async def get_payment_by_order_endpoint(
    order_id: int,
    current_user = Depends(any_authenticated_user),
    db: AsyncSession = Depends(get_session)
):
    """Get detailed payment information for an order (CONVENIENCE ENDPOINT)"""
    user_type = "customer" if isinstance(current_user, JwtPayload_Customer) else "employee"
    payment_details = await get_payment_by_order_id(db, order_id, current_user.sub, user_type)
    
    if not payment_details:
        raise HTTPException(status_code=404, detail="Payment not found or access denied")
    
    return PaymentResponse(**payment_details)

@router.get("/", response_model=List[PaymentListResponse], summary="Get payments by role")
async def get_payments_list(
    status: Optional[str] = Query(None, description="Filter by payment status"),
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user = Depends(any_authenticated_user),
    db: AsyncSession = Depends(get_session)
):
    """Get payments filtered by user role and permissions"""
    user_type = "customer" if isinstance(current_user, JwtPayload_Customer) else "employee"
    role = getattr(current_user, 'role', None) if user_type == "employee" else None
    
    payments = await get_payments_by_role(db, current_user.sub, user_type, role, status, limit, offset)
    return [PaymentListResponse(**payment) for payment in payments]

@router.get("/stats/overview", response_model=PaymentStatsResponse, summary="Get payment statistics")
async def get_payment_statistics(
    current_user = Depends(any_authenticated_user),
    db: AsyncSession = Depends(get_session)
):
    """Get payment statistics based on user role"""
    user_type = "customer" if isinstance(current_user, JwtPayload_Customer) else "employee"
    role = getattr(current_user, 'role', None) if user_type == "employee" else None
    
    stats = await get_payment_stats(db, current_user.sub, user_type, role)
    return PaymentStatsResponse(**stats)

@router.get("/pending/list", response_model=List[PendingPaymentResponse], summary="Get pending payments")
async def get_pending_payments_list(
    current_user: JwtPayload_Employee = Depends(service_staff),
    db: AsyncSession = Depends(get_session)
):
    """Get all orders with pending payments for staff to collect"""
    payments = await get_pending_payments(db, current_user.sub, current_user.role)
    return [PendingPaymentResponse(**payment) for payment in payments]

# ============ UPDATE OPERATIONS - PAYMENT_ID ENDPOINTS ============

@router.patch("/payment/{payment_id}/status", response_model=MessageResponse, summary="Update payment status by payment ID")
async def update_payment_status_by_id_endpoint(
    payment_id: int,
    status_data: PaymentStatusUpdateRequest,
    current_user: JwtPayload_Employee = Depends(admin_or_manager),
    db: AsyncSession = Depends(get_session)
):
    """Update payment status by payment_id (PRIMARY ENDPOINT)"""
    updated_payment_id = await update_payment_status_by_payment_id(
        db, payment_id, status_data.status.value, 
        status_data.transaction_id, current_user.sub, current_user.role
    )
    return MessageResponse(
        message=f"Payment status updated to {status_data.status.value}",
        payment_id=updated_payment_id  # ✅ Return payment_id
    )

@router.post("/payment/{payment_id}/confirm", response_model=MessageResponse, summary="Confirm payment by payment ID")
async def confirm_payment_by_id_endpoint(
    payment_id: int,
    confirm_data: PaymentConfirmRequest,
    current_user: JwtPayload_Customer = Depends(customers_only),
    db: AsyncSession = Depends(get_session)
):
    """Customer confirms online payment by payment_id (PRIMARY ENDPOINT)"""
    confirmed_payment_id = await confirm_payment_by_payment_id(
        db, payment_id, confirm_data.transaction_id, current_user.sub
    )
    return MessageResponse(
        message="Payment confirmed successfully",
        payment_id=confirmed_payment_id  # ✅ Return payment_id
    )

@router.post("/payment/{payment_id}/refund", response_model=MessageResponse, summary="Process refund by payment ID")
async def process_refund_by_id_endpoint(
    payment_id: int,
    refund_data: RefundRequest,
    current_user: JwtPayload_Employee = Depends(admin_or_manager),
    db: AsyncSession = Depends(get_session)
):
    """Process payment refund by payment_id (PRIMARY ENDPOINT)"""
    refunded_payment_id = await process_refund_by_payment_id(
        db, payment_id, refund_data.refund_amount, refund_data.reason, current_user.sub
    )
    return MessageResponse(
        message="Refund processed successfully",
        payment_id=refunded_payment_id  # ✅ Return payment_id
    )

# ============ UPDATE OPERATIONS - ORDER_ID ENDPOINTS (CONVENIENCE) ============

@router.patch("/order/{order_id}/status", response_model=MessageResponse, summary="Update payment status by order ID")
async def update_payment_status_by_order_endpoint(
    order_id: int,
    status_data: PaymentStatusUpdateRequest,
    current_user: JwtPayload_Employee = Depends(admin_or_manager),
    db: AsyncSession = Depends(get_session)
):
    """Update payment status by order_id (CONVENIENCE ENDPOINT)"""
    updated_payment_id = await update_payment_status_by_order_id(
        db, order_id, status_data.status.value, 
        status_data.transaction_id, current_user.sub, current_user.role
    )
    return MessageResponse(
        message=f"Payment status updated to {status_data.status.value}",
        payment_id=updated_payment_id,  # ✅ Return payment_id
        order_id=order_id
    )

@router.post("/order/{order_id}/confirm", response_model=MessageResponse, summary="Confirm payment by order ID")
async def confirm_payment_by_order_endpoint(
    order_id: int,
    confirm_data: PaymentConfirmRequest,
    current_user: JwtPayload_Customer = Depends(customers_only),
    db: AsyncSession = Depends(get_session)
):
    """Customer confirms online payment by order_id (CONVENIENCE ENDPOINT)"""
    confirmed_payment_id = await confirm_payment_by_order_id(
        db, order_id, confirm_data.transaction_id, current_user.sub
    )
    return MessageResponse(
        message="Payment confirmed successfully",
        payment_id=confirmed_payment_id,  # ✅ Return payment_id
        order_id=order_id
    )

@router.post("/order/{order_id}/collect", response_model=MessageResponse, summary="Collect payment by order ID")
async def collect_payment_by_order_endpoint(
    order_id: int,
    collect_data: CollectPaymentRequest = CollectPaymentRequest(),
    current_user: JwtPayload_Employee = Depends(service_staff),
    db: AsyncSession = Depends(get_session)
):
    """Staff collects payment from customer by order_id (CONVENIENCE ENDPOINT)"""
    collected_payment_id = await update_payment_status_by_order_id(
        db, order_id, "completed", 
        collect_data.transaction_id, current_user.sub, current_user.role
    )
    return MessageResponse(
        message=f"Payment collected successfully for order #{order_id}",
        payment_id=collected_payment_id,  # ✅ Return payment_id
        order_id=order_id
    )
