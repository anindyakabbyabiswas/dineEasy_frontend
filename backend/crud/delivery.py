from sqlalchemy import select, update, func, desc
from sqlalchemy.orm import selectinload, joinedload
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException
from models.models import Delivery, Orders, Employee, User, TableSession
from datetime import datetime
from typing import List, Dict, Optional

# ============ READ OPERATIONS ============

async def get_delivery_by_order_id(db: AsyncSession, order_id: int, user_id: str, user_type: str) -> Optional[Dict]:
    """Get delivery details by order_id"""
    stmt = (
        select(Delivery)
        .where(Delivery.order_id == order_id)
        .options(
            joinedload(Delivery.order_for_user),  # ✅ Inherited from Orders
            joinedload(Delivery.placed_by_user),  # ✅ Inherited from Orders
            joinedload(Delivery.session).joinedload(TableSession.table)  # ✅ Inherited from Orders
        )
    )
    
    result = await db.execute(stmt)
    delivery = result.scalar_one_or_none()
    
    if not delivery:
        return None
    
    # Access control for customers
    if user_type == 'customer':
        if delivery.order_for_user_id != user_id and not delivery.guest_name:
            return None
    
    # Build customer display name
    customer_display_name = None
    if delivery.order_for_user:
        customer_display_name = delivery.order_for_user.name
    elif delivery.guest_name:
        customer_display_name = f"{delivery.guest_name} (Guest)"
    
    return {
        'order_id': delivery.order_id,
        'address': delivery.address,
        'status': delivery.status,
        'delivery_time': delivery.delivery_time,
        'customer_name': customer_display_name,
        'guest_name': delivery.guest_name,
        'order_status': delivery.order_status,  # ✅ Inherited from Orders
        'order_type': delivery.order_type,      # ✅ Inherited from Orders
        'created_at': delivery.created_at,      # ✅ Inherited from Orders
        'updated_at': delivery.updated_at,      # ✅ Inherited from Orders
        'placed_by_name': delivery.placed_by_user.name if delivery.placed_by_user else None
    }

async def get_deliveries_by_role(
    db: AsyncSession,
    user_id: str,
    user_type: str,
    role: Optional[str],
    status: Optional[str],
    limit: int,
    offset: int = 0
) -> List[Dict]:
    """List deliveries filtered by role and status"""
    stmt = (
        select(Delivery)
        .options(
            joinedload(Delivery.order_for_user),  # ✅ Fixed: Direct inheritance
            joinedload(Delivery.placed_by_user),  # ✅ Fixed: Direct inheritance
            joinedload(Delivery.session).joinedload(TableSession.table)  # ✅ Fixed: Direct inheritance
        )
        .order_by(desc(Delivery.order_id))
        .limit(limit)
        .offset(offset)
    )
    
    # Role-based filtering (using inherited fields)
    if user_type == 'customer':
        stmt = stmt.where(Delivery.order_for_user_id == user_id)
    elif user_type == 'employee' and role == 'waiter':
        stmt = stmt.where(Delivery.placed_by_user_id == user_id)
    # admin/manager see all deliveries
    
    if status:
        stmt = stmt.where(Delivery.status == status)
    
    result = await db.execute(stmt)
    deliveries = result.scalars().all()
    
    resp = []
    for d in deliveries:
        # Build customer display name
        customer_display_name = None
        if d.order_for_user:
            customer_display_name = d.order_for_user.name
        elif d.guest_name:
            customer_display_name = f"{d.guest_name} (Guest)"
        
        resp.append({
            'order_id': d.order_id,
            'address': d.address,
            'status': d.status,
            'delivery_time': d.delivery_time,
            'customer_name': customer_display_name,
            'guest_name': d.guest_name,
            'order_status': d.order_status,  # ✅ Inherited from Orders
            'created_at': d.created_at        # ✅ Inherited from Orders
        })
    
    return resp

# ============ UPDATE OPERATIONS ============

async def update_delivery_info_by_order_id(db: AsyncSession, order_id: int, update_data: dict, user_id: str, user_role: str) -> int:
    """Update delivery information by order_id"""
    try:
        delivery = await db.get(Delivery, order_id)
        if not delivery:
            raise HTTPException(404, "Delivery record not found")
        
        # Role-based access control (using inherited fields)
        if user_role not in ['admin', 'manager', 'waiter']:
            if delivery.order_for_user_id != user_id and not delivery.guest_name:
                raise HTTPException(403, "Access denied")
        
        # Update delivery fields
        changed = False
        for field in ['address', 'status', 'delivery_time']:
            if field in update_data and update_data[field] is not None:
                new_value = update_data[field]
                if getattr(delivery, field) != new_value:
                    setattr(delivery, field, new_value)
                    changed = True
        
        if changed:
            # Update order status based on delivery status (using inherited fields)
            if update_data.get('status') == 'Delivered' and delivery.order_status != 'completed':
                delivery.order_status = 'completed'  # ✅ Inherited from Orders
                delivery.updated_at = datetime.utcnow()  # ✅ Inherited from Orders
            
            await db.commit()
        
        return order_id
        
    except Exception as e:
        await db.rollback()
        if isinstance(e, HTTPException):
            raise
        raise HTTPException(500, f"Delivery update failed: {str(e)}")

async def cancel_delivery(db: AsyncSession, order_id: int, reason: str, canceller_id: str, user_role: str) -> int:
    """Cancel delivery with reason"""
    try:
        delivery = await db.get(Delivery, order_id)
        if not delivery:
            raise HTTPException(404, "Delivery record not found")
        
        if delivery.status == 'Delivered':
            raise HTTPException(400, "Cannot cancel delivered order")
        
        if delivery.status == 'Cancelled':
            raise HTTPException(400, "Delivery already cancelled")
        
        # Role-based access control
        if user_role not in ['admin', 'manager', 'waiter']:
            if delivery.order_for_user_id != canceller_id and not delivery.guest_name:
                raise HTTPException(403, "Access denied")
        
        # Cancel delivery
        delivery.status = 'Cancelled'
        
        # Update order status (using inherited fields)
        delivery.order_status = 'cancelled'  # ✅ Inherited from Orders
        delivery.updated_at = datetime.utcnow()  # ✅ Inherited from Orders
        
        await db.commit()
        return order_id
        
    except Exception as e:
        await db.rollback()
        if isinstance(e, HTTPException):
            raise
        raise HTTPException(500, f"Delivery cancellation failed: {str(e)}")

# ============ STATISTICS ============

async def get_delivery_stats(db: AsyncSession, user_id: str, user_type: str, role: str = None) -> Dict:
    """Get delivery statistics based on user role"""
    base_query = select(Delivery.status, func.count(Delivery.order_id).label('count'))
    
    # Role-based filtering (using inherited fields)
    if user_type == 'customer':
        base_query = base_query.where(Delivery.order_for_user_id == user_id)
    elif user_type == 'employee' and role == 'waiter':
        base_query = base_query.where(Delivery.placed_by_user_id == user_id)
    # admin/manager see all
    
    base_query = base_query.group_by(Delivery.status)
    
    result = await db.execute(base_query)
    stats_raw = result.fetchall()
    
    stats = {
        'Pending': 0,
        'Out for Delivery': 0,
        'Delivered': 0,
        'Cancelled': 0
    }
    
    for row in stats_raw:
        stats[row.status] = row.count
    
    stats['total'] = sum(stats.values())
    
    return stats

async def get_pending_deliveries(db: AsyncSession, user_id: str, user_role: str, limit: int = 50) -> List[Dict]:
    """Get pending deliveries for staff to manage"""
    stmt = (
        select(Delivery)
        .where(Delivery.status.in_(['Pending', 'Out for Delivery']))
        .options(
            joinedload(Delivery.order_for_user),  # ✅ Fixed: Direct inheritance
            joinedload(Delivery.session).joinedload(TableSession.table)  # ✅ Fixed: Direct inheritance
        )
        .order_by(desc(Delivery.order_id))
        .limit(limit)
    )
    
    # Filter by waiter if needed (using inherited fields)
    if user_role == 'waiter':
        stmt = stmt.where(Delivery.placed_by_user_id == user_id)
    
    result = await db.execute(stmt)
    deliveries = result.scalars().all()
    
    resp = []
    for d in deliveries:
        # Build customer display name
        customer_display_name = None
        if d.order_for_user:
            customer_display_name = d.order_for_user.name
        elif d.guest_name:
            customer_display_name = f"{d.guest_name} (Guest)"
        
        resp.append({
            'order_id': d.order_id,
            'address': d.address,
            'status': d.status,
            'delivery_time': d.delivery_time,
            'customer_name': customer_display_name,
            'guest_name': d.guest_name,
            'created_at': d.created_at  # ✅ Inherited from Orders
        })
    
    return resp