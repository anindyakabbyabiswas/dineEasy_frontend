from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import datetime
from typing import List, Optional, Dict, Any

from core.security import customers_only, service_staff, chef_only, admin_or_manager, any_authenticated_user
from api.auth.schema import JwtPayload_Customer, JwtPayload_Employee
from core.database import get_session

from crud.order import (
    checkout_cart_to_pending_order,
    insert_waiter_order,
    update_order_details,
    update_order_items,
    update_single_order_item,
    update_order_status,
    bulk_update_order_status,
    update_payment_info,
    assign_chef_to_order,
    update_delivery_info,
    confirm_online_payment,
    approve_order,
    cancel_order,
    get_order_details,
    get_orders_by_role,
    get_order_stats_by_role,
    add_customer_cart_to_session,
    add_waiter_order_to_session,
    get_session_info,
    get_user_active_session,
    collect_payment_for_order,
    get_orders_with_pending_payments
)

from api.order.schema import (
    CheckoutRequest, PendingOrderResponse, WaiterOrderRequest, OrderResponse,
    OrderUpdateRequest, OrderItemsUpdateRequest, MessageResponse,
    OrderStatusUpdateRequest, ChefStatusUpdateRequest, PaymentUpdateRequest,
    OrderCancelRequest, ChefAssignmentRequest, DeliveryUpdateRequest,
    BulkOrderStatusRequest, OrderListResponse, OrderStatsResponse, ConfirmOnlinePaymentRequest,
    SessionCheckoutRequest, SessionOrderRequest,
    SessionInfoResponse, SessionOrderResponse, CollectPaymentRequest, PendingPaymentOrderResponse
)

router = APIRouter(prefix="/orders", tags=["Orders"])

# ============ CREATE OPERATIONS ============
@router.post("/checkout", response_model=PendingOrderResponse, summary="Customer checkout cart to pending order")
async def checkout_cart_endpoint(
    checkout_data: CheckoutRequest,
    current_user: JwtPayload_Customer = Depends(customers_only),
    db: AsyncSession = Depends(get_session)
):
    """Customer cart checkout - creates pending order"""
    result = await checkout_cart_to_pending_order(db, current_user.sub, checkout_data.model_dump())
    return PendingOrderResponse(
        order_id=result['order'].order_id,
        order_type=result['order'].order_type,
        order_status=result['order'].order_status,
        total_amount=result['total_amount'],
        payment_type=result['payment'].payment_type,
        payment_method=result['payment'].payment_method,
        created_at=result['order'].created_at,
        message=result['message'],
        needs_confirmation=(result['payment'].payment_type == 'online')
    )

@router.post("/waiter-order", response_model=OrderResponse, summary="Waiter creates order")
async def waiter_create_order_endpoint(
    order_data: WaiterOrderRequest,
    current_user: JwtPayload_Employee = Depends(service_staff),
    db: AsyncSession = Depends(get_session)
):
    """Waiter creates order for existing customer or guest"""
    result = await insert_waiter_order(db, current_user.sub, order_data.model_dump())
    order_details = await get_order_details(db, result['order'].order_id, current_user.sub, 'employee')
    if not order_details:
        raise HTTPException(status_code=404, detail="Order not found")
    return OrderResponse(**order_details)

# ============ STATIC ROUTES (MUST COME BEFORE ALL PARAMETERIZED ROUTES) ============
@router.get("/pending-payments", response_model=List[PendingPaymentOrderResponse], summary="Get orders with pending payments")
async def get_pending_payment_orders(
    current_user: JwtPayload_Employee = Depends(service_staff),
    db: AsyncSession = Depends(get_session)
):
    """Get all orders with pending payments for staff to collect"""
    orders = await get_orders_with_pending_payments(db, current_user.sub, current_user.role)
    return [PendingPaymentOrderResponse(**order) for order in orders]

@router.get("/stats/overview", response_model=OrderStatsResponse, summary="Get order statistics")
async def get_order_statistics(
    current_user = Depends(any_authenticated_user),
    db: AsyncSession = Depends(get_session)
):
    """Get order statistics based on user role"""
    user_type = "customer" if isinstance(current_user, JwtPayload_Customer) else "employee"
    role = getattr(current_user, 'role', None) if user_type == "employee" else None
    stats = await get_order_stats_by_role(db, current_user.sub, user_type, role)
    return OrderStatsResponse(**stats)

@router.put("/bulk/status", response_model=Dict[str, Any], summary="Bulk update order status")
async def bulk_update_status_endpoint(
    bulk_data: BulkOrderStatusRequest,
    current_user: JwtPayload_Employee = Depends(service_staff),
    db: AsyncSession = Depends(get_session)
):
    """Bulk update order status for multiple orders"""
    result = await bulk_update_order_status(
        db, bulk_data.order_ids, bulk_data.status, current_user.sub, current_user.role
    )
    return {
        "message": f"Updated {result['updated_count']} out of {result['total_count']} orders",
        "details": result
    }

@router.get("/my-session", response_model=Optional[SessionInfoResponse], summary="Get customer's active session")
async def get_my_active_session_endpoint(
    current_user: JwtPayload_Customer = Depends(customers_only),
    db: AsyncSession = Depends(get_session)
):
    """Get customer's currently active table session if any"""
    session_id = await get_user_active_session(db, current_user.sub)
    if not session_id:
        return None
    session_info = await get_session_info(db, session_id, current_user.sub, "customer")
    if session_info:
        return SessionInfoResponse(**session_info)
    return None

@router.get("/", response_model=List[OrderListResponse], summary="Get orders by role")
async def get_orders_list(
    status: Optional[str] = Query(None, description="Filter by order status"),
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user = Depends(any_authenticated_user),
    db: AsyncSession = Depends(get_session)
):
    """Get orders filtered by user role and permissions"""
    user_type = "customer" if isinstance(current_user, JwtPayload_Customer) else "employee"
    role = getattr(current_user, 'role', None) if user_type == "employee" else None
    orders = await get_orders_by_role(db, current_user.sub, user_type, role, status, limit, offset)
    return [OrderListResponse(**order) for order in orders]

# ============ SESSION-BASED OPERATIONS (SPECIFIC ROUTES BEFORE PARAMETERIZED) ============
@router.post("/session/{session_id}/add-cart", response_model=SessionOrderResponse, summary="Add customer cart to existing table session")
async def add_cart_to_session_endpoint(
    session_id: int,
    checkout_data: SessionCheckoutRequest,
    current_user: JwtPayload_Customer = Depends(customers_only),
    db: AsyncSession = Depends(get_session)
):
    """Customer adds their cart to an existing table session"""
    order_data = checkout_data.model_dump()
    result = await add_customer_cart_to_session(db, session_id, current_user.sub, order_data)
    return SessionOrderResponse(
        order_id=result['order'].order_id,
        session_id=result['session_id'],
        message=result['message'],
        needs_confirmation=(result['payment'].payment_type == 'online')
    )

@router.post("/session/{session_id}/add-order", response_model=SessionOrderResponse, summary="Waiter adds order to existing table session")
async def add_order_to_session_endpoint(
    session_id: int,
    order_data: SessionOrderRequest,
    current_user: JwtPayload_Employee = Depends(service_staff),
    db: AsyncSession = Depends(get_session)
):
    """Waiter adds order to an existing table session"""
    result = await add_waiter_order_to_session(db, session_id, current_user.sub, order_data.model_dump())
    return SessionOrderResponse(
        order_id=result['order'].order_id,
        session_id=result['session_id'],
        message=result['message'],
        needs_confirmation=False
    )

@router.get("/session/{session_id}/orders", response_model=List[OrderListResponse], summary="Get all orders for table session")
async def get_session_orders_endpoint(
    session_id: int,
    current_user = Depends(any_authenticated_user),
    db: AsyncSession = Depends(get_session)
):
    """Get all orders for a specific table session"""
    user_type = "customer" if isinstance(current_user, JwtPayload_Customer) else "employee"
    session_info = await get_session_info(db, session_id, current_user.sub, user_type)
    if not session_info:
        raise HTTPException(status_code=404, detail="Session not found")
    return [OrderListResponse(**order) for order in session_info['session_orders']]

@router.get("/session/{session_id}", response_model=SessionInfoResponse, summary="Get table session details")
async def get_session_details_endpoint(
    session_id: int,
    current_user = Depends(any_authenticated_user),
    db: AsyncSession = Depends(get_session)
):
    """Get detailed information about a table session and its orders"""
    user_type = "customer" if isinstance(current_user, JwtPayload_Customer) else "employee"
    session_info = await get_session_info(db, session_id, current_user.sub, user_type)
    if not session_info:
        raise HTTPException(status_code=404, detail="Session not found")
    return SessionInfoResponse(**session_info)

# ============ CONFIRMATION AND APPROVAL (SPECIFIC ROUTES) ============
@router.post("/confirm-payment/{order_id}", response_model=MessageResponse, summary="Confirm online payment")
async def confirm_online_payment_endpoint(
    order_id: int,
    payment_data: ConfirmOnlinePaymentRequest,
    current_user: JwtPayload_Customer = Depends(customers_only),
    db: AsyncSession = Depends(get_session)
):
    """Customer confirms online payment by providing transaction ID"""
    await confirm_online_payment(db, current_user.sub, order_id, payment_data.transaction_id)
    return MessageResponse(
        message=f"Payment confirmed for order #{order_id}. Order is now being prepared!",
        order_id=order_id
    )

# ============ PARAMETERIZED ROUTES (MUST COME AFTER ALL STATIC ROUTES) ============
@router.post("/{order_id}/collect-payment", response_model=MessageResponse, summary="Waiter collects payment from customer")
async def collect_payment_endpoint(
    order_id: int,
    payment_data: CollectPaymentRequest = CollectPaymentRequest(),
    current_user: JwtPayload_Employee = Depends(service_staff),
    db: AsyncSession = Depends(get_session)
):
    """Waiter collects payment from customer (for orders with pending payments)"""
    await collect_payment_for_order(
        db, order_id, payment_data.model_dump(exclude_none=True), current_user.sub
    )
    return MessageResponse(
        message=f"Payment collected successfully for order #{order_id}",
        order_id=order_id
    )

@router.put("/{order_id}/approve", response_model=MessageResponse, summary="Approve pending order")
async def approve_order_endpoint(
    order_id: int,
    current_user: JwtPayload_Employee = Depends(service_staff),
    db: AsyncSession = Depends(get_session)
):
    """Staff approves pending order (for offline payments only)"""
    await approve_order(db, order_id, current_user.sub)
    return MessageResponse(
        message=f"Order #{order_id} approved and chef assigned",
        order_id=order_id
    )

@router.patch("/{order_id}/assign-chef", response_model=MessageResponse, summary="Assign chef to order")
async def assign_chef_endpoint(
    order_id: int,
    assignment_data: ChefAssignmentRequest,
    current_user: JwtPayload_Employee = Depends(admin_or_manager),
    db: AsyncSession = Depends(get_session)
):
    """Manually assign chef to order (admin/manager only)"""
    await assign_chef_to_order(db, order_id, assignment_data.chef_user_id, current_user.sub)
    return MessageResponse(
        message=f"Chef assigned to order #{order_id} successfully",
        order_id=order_id
    )

@router.put("/{order_id}/chef-status", response_model=MessageResponse, summary="Chef updates cooking status")
async def chef_update_status(
    order_id: int,
    status_data: ChefStatusUpdateRequest,
    current_user: JwtPayload_Employee = Depends(chef_only),
    db: AsyncSession = Depends(get_session)
):
    """Chef updates order preparation status"""
    await update_order_status(db, order_id, status_data.status, current_user.sub, 'chef')
    return MessageResponse(
        message=f"Order #{order_id} marked as {status_data.status}",
        order_id=order_id
    )

@router.patch("/{order_id}/delivery", response_model=MessageResponse, summary="Update delivery information")
async def update_delivery_endpoint(
    order_id: int,
    delivery_data: DeliveryUpdateRequest,
    current_user: JwtPayload_Employee = Depends(service_staff),
    db: AsyncSession = Depends(get_session)
):
    """Update delivery information"""
    await update_delivery_info(db, order_id, delivery_data.model_dump(exclude_unset=True), current_user.sub, current_user.role)
    return MessageResponse(
        message=f"Delivery information updated for order #{order_id}",
        order_id=order_id
    )

@router.patch("/{order_id}/payment", response_model=MessageResponse, summary="Update payment information")
async def update_payment_endpoint(
    order_id: int,
    payment_data: PaymentUpdateRequest,
    current_user: JwtPayload_Employee = Depends(admin_or_manager),
    db: AsyncSession = Depends(get_session)
):
    """Update payment information (admin/manager only)"""
    await update_payment_info(db, order_id, payment_data.model_dump(exclude_unset=True), current_user.sub, current_user.role)
    return MessageResponse(
        message=f"Payment information updated for order #{order_id}",
        order_id=order_id
    )

@router.put("/{order_id}/status", response_model=MessageResponse, summary="Update order status")
async def update_order_status_endpoint(
    order_id: int,
    status_data: OrderStatusUpdateRequest,
    current_user: JwtPayload_Employee = Depends(service_staff),
    db: AsyncSession = Depends(get_session)
):
    """Update order status based on role permissions"""
    await update_order_status(db, order_id, status_data.status, current_user.sub, current_user.role)
    return MessageResponse(
        message=f"Order #{order_id} status updated to {status_data.status}",
        order_id=order_id
    )

@router.patch("/{order_id}/items/{menu_item_id}", response_model=MessageResponse, summary="Update single order item")
async def update_single_item_endpoint(
    order_id: int,
    menu_item_id: int,
    quantity: int = Query(..., ge=0, description="New quantity (0 to remove item)"),
    current_user = Depends(any_authenticated_user),
    db: AsyncSession = Depends(get_session)
):
    """Update quantity of a single order item"""
    user_type = "customer" if isinstance(current_user, JwtPayload_Customer) else "employee"
    await update_single_order_item(db, order_id, menu_item_id, quantity, current_user.sub, user_type)
    action = "removed" if quantity == 0 else "updated"
    return MessageResponse(
        message=f"Order item {action} successfully",
        order_id=order_id
    )

@router.put("/{order_id}/items", response_model=MessageResponse, summary="Update all order items")
async def update_order_items_endpoint(
    order_id: int,
    items_data: OrderItemsUpdateRequest,
    current_user = Depends(any_authenticated_user),
    db: AsyncSession = Depends(get_session)
):
    """Update order items (replace all items)"""
    user_type = "customer" if isinstance(current_user, JwtPayload_Customer) else "employee"
    await update_order_items(db, order_id, [item.model_dump() for item in items_data.items], current_user.sub, user_type)
    return MessageResponse(
        message=f"Order #{order_id} items updated successfully",
        order_id=order_id
    )

@router.patch("/{order_id}/details", response_model=OrderResponse, summary="Update order details")
async def update_order_details_endpoint(
    order_id: int,
    update_data: OrderUpdateRequest,
    current_user = Depends(any_authenticated_user),
    db: AsyncSession = Depends(get_session)
):
    """Update order details (delivery address, order type)"""
    user_type = "customer" if isinstance(current_user, JwtPayload_Customer) else "employee"
    updated_order = await update_order_details(
        db, order_id, update_data.model_dump(exclude_unset=True),
        current_user.sub, user_type
    )
    if not updated_order:
        raise HTTPException(status_code=404, detail="Order not found or access denied")
    return OrderResponse(**updated_order)

@router.delete("/{order_id}", response_model=MessageResponse, summary="Cancel order")
async def cancel_order_endpoint(
    order_id: int,
    cancel_data: Optional[OrderCancelRequest] = None,
    current_user = Depends(any_authenticated_user),
    db: AsyncSession = Depends(get_session)
):
    """Cancel order with proper validation"""
    user_type = "customer" if isinstance(current_user, JwtPayload_Customer) else "employee"
    reason = cancel_data.reason if cancel_data else None
    await cancel_order(db, order_id, current_user.sub, user_type, reason)
    return MessageResponse(
        message=f"Order #{order_id} cancelled successfully",
        order_id=order_id
    )

@router.get("/{order_id}", response_model=OrderResponse, summary="Get order details")
async def get_order_details_endpoint(
    order_id: int,
    current_user = Depends(any_authenticated_user),
    db: AsyncSession = Depends(get_session)
):
    """Get detailed order information with role-based filtering"""
    user_type = "customer" if isinstance(current_user, JwtPayload_Customer) else "employee"
    order_details = await get_order_details(db, order_id, current_user.sub, user_type)
    if not order_details:
        raise HTTPException(status_code=404, detail="Order not found or access denied")
    return OrderResponse(**order_details)
