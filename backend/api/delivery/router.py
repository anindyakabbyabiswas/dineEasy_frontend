from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional
from datetime import datetime
from core.security import customers_only, service_staff, admin_or_manager, any_authenticated_user
from api.auth.schema import JwtPayload_Customer, JwtPayload_Employee
from core.database import get_session

from crud.delivery import (
    get_delivery_by_order_id,
    get_deliveries_by_role,
    update_delivery_info_by_order_id,
    cancel_delivery,
    get_delivery_stats,
    get_pending_deliveries
)

from api.delivery.schema import (
    DeliveryUpdateRequest,
    DeliveryCancelRequest,
    DeliveryResponse,
    DeliveryListResponse,
    DeliveryStatsResponse,
    PendingDeliveryResponse,
    MessageResponse
)

router = APIRouter(prefix="/deliveries", tags=["Delivery Management"])

# ============ READ OPERATIONS ============

@router.get("/order/{order_id}", response_model=DeliveryResponse, summary="Get delivery details by order ID")
async def get_delivery_by_order_endpoint(
    order_id: int,
    current_user = Depends(any_authenticated_user),
    db: AsyncSession = Depends(get_session)
):
    """Get detailed delivery information for an order (supports guest orders)"""
    user_type = "customer" if isinstance(current_user, JwtPayload_Customer) else "employee"
    delivery_details = await get_delivery_by_order_id(db, order_id, current_user.sub, user_type)
    
    if not delivery_details:
        raise HTTPException(status_code=404, detail="Delivery not found or access denied")
    
    return DeliveryResponse(**delivery_details)

@router.get("/", response_model=List[DeliveryListResponse], summary="Get deliveries by role")
async def get_deliveries_list(
    status: Optional[str] = Query(None, description="Filter by delivery status"),
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user = Depends(any_authenticated_user),
    db: AsyncSession = Depends(get_session)
):
    """Get deliveries filtered by user role and permissions"""
    user_type = "customer" if isinstance(current_user, JwtPayload_Customer) else "employee"
    role = getattr(current_user, 'role', None) if user_type == "employee" else None
    
    deliveries = await get_deliveries_by_role(db, current_user.sub, user_type, role, status, limit, offset)
    return [DeliveryListResponse(**delivery) for delivery in deliveries]

@router.get("/stats/overview", response_model=DeliveryStatsResponse, summary="Get delivery statistics")
async def get_delivery_statistics(
    current_user = Depends(any_authenticated_user),
    db: AsyncSession = Depends(get_session)
):
    """Get delivery statistics based on user role"""
    user_type = "customer" if isinstance(current_user, JwtPayload_Customer) else "employee"
    role = getattr(current_user, 'role', None) if user_type == "employee" else None
    
    stats = await get_delivery_stats(db, current_user.sub, user_type, role)
    return DeliveryStatsResponse(**stats)

@router.get("/pending/list", response_model=List[PendingDeliveryResponse], summary="Get pending deliveries")
async def get_pending_deliveries_list(
    current_user: JwtPayload_Employee = Depends(service_staff),
    db: AsyncSession = Depends(get_session)
):
    """Get all pending deliveries for staff to manage"""
    deliveries = await get_pending_deliveries(db, current_user.sub, current_user.role)
    return [PendingDeliveryResponse(**delivery) for delivery in deliveries]

# ============ UPDATE OPERATIONS ============

@router.patch("/order/{order_id}", response_model=MessageResponse, summary="Update delivery information")
async def update_delivery_by_order_endpoint(
    order_id: int,
    update_data: DeliveryUpdateRequest,
    current_user = Depends(any_authenticated_user),
    db: AsyncSession = Depends(get_session)
):
    """Update delivery information by order_id"""
    user_type = "customer" if isinstance(current_user, JwtPayload_Customer) else "employee"
    user_role = getattr(current_user, 'role', 'customer') if user_type == "employee" else 'customer'
    
    updated_order_id = await update_delivery_info_by_order_id(
        db, order_id, update_data.model_dump(exclude_unset=True), 
        current_user.sub, user_role
    )
    
    return MessageResponse(
        message="Delivery information updated successfully",
        order_id=updated_order_id
    )

@router.post("/order/{order_id}/cancel", response_model=MessageResponse, summary="Cancel delivery")
async def cancel_delivery_endpoint(
    order_id: int,
    cancel_data: DeliveryCancelRequest,
    current_user = Depends(any_authenticated_user),
    db: AsyncSession = Depends(get_session)
):
    """Cancel delivery with reason"""
    user_type = "customer" if isinstance(current_user, JwtPayload_Customer) else "employee"
    user_role = getattr(current_user, 'role', 'customer') if user_type == "employee" else 'customer'
    
    # Customers can only cancel their own deliveries
    if user_type == 'customer':
        user_role = 'customer'  # Ensure customers don't bypass restrictions
    
    cancelled_order_id = await cancel_delivery(
        db, order_id, cancel_data.reason, current_user.sub, user_role
    )
    
    return MessageResponse(
        message=f"Delivery for order #{order_id} cancelled successfully",
        order_id=cancelled_order_id
    )

# ============ STATUS UPDATE SHORTCUTS ============

@router.post("/order/{order_id}/mark-out-for-delivery", response_model=MessageResponse, summary="Mark as out for delivery")
async def mark_out_for_delivery_endpoint(
    order_id: int,
    current_user: JwtPayload_Employee = Depends(service_staff),
    db: AsyncSession = Depends(get_session)
):
    """Mark delivery as out for delivery (service staff only)"""
    update_data = {"status": "Out for Delivery", "delivery_time": datetime.utcnow()}
    
    updated_order_id = await update_delivery_info_by_order_id(
        db, order_id, update_data, current_user.sub, current_user.role
    )
    
    return MessageResponse(
        message=f"Order #{order_id} marked as out for delivery",
        order_id=updated_order_id
    )

@router.post("/order/{order_id}/mark-delivered", response_model=MessageResponse, summary="Mark as delivered")
async def mark_delivered_endpoint(
    order_id: int,
    current_user: JwtPayload_Employee = Depends(service_staff),
    db: AsyncSession = Depends(get_session)
):
    """Mark delivery as delivered (service staff only)"""
    update_data = {"status": "Delivered", "delivery_time": datetime.utcnow()}
    
    updated_order_id = await update_delivery_info_by_order_id(
        db, order_id, update_data, current_user.sub, current_user.role
    )
    
    return MessageResponse(
        message=f"Order #{order_id} marked as delivered",
        order_id=updated_order_id
    )
