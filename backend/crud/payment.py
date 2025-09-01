from sqlalchemy import select, update, func, and_, or_, desc
from sqlalchemy.orm import selectinload, joinedload
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException
from models.models import Payment, Orders, Employee, User, TableSession
from datetime import datetime, timedelta
from typing import List, Dict, Optional
from decimal import Decimal

# ============ UTILITY FUNCTIONS ============

def _to_decimal(value) -> Decimal:
    """Convert any value to Decimal safely"""
    return Decimal(str(value or 0))

# ============ READ OPERATIONS ============

async def get_payment_by_payment_id(db: AsyncSession, payment_id: int, user_id: str, user_type: str) -> Optional[Dict]:
    """Get payment details by payment_id - PRIMARY FUNCTION"""
    stmt = (
        select(Payment)
        .where(Payment.payment_id == payment_id)
        .options(
            joinedload(Payment.order).joinedload(Orders.order_for_user),
            joinedload(Payment.paid_by_user),
            joinedload(Payment.order).joinedload(Orders.session).joinedload(TableSession.table)
        )
    )
    
    result = await db.execute(stmt)
    payment = result.scalar_one_or_none()
    
    if not payment:
        return None
    
    # Access control for customers - can access own payments or guest payments they made
    if user_type == 'customer':
        order = payment.order
        if order.order_for_user_id != user_id and order.guest_name is None:
            return None
    
    # Build customer display name
    customer_display_name = None
    if payment.order.order_for_user:
        customer_display_name = payment.order.order_for_user.name
    elif payment.order.guest_name:
        customer_display_name = f"{payment.order.guest_name} (Guest)"
    
    return {
        'payment_id': payment.payment_id,  # ✅ Primary identifier
        'order_id': payment.order_id,
        'payment_type': payment.payment_type,
        'payment_method': payment.payment_method,
        'amount': payment.amount,
        'payment_status': payment.payment_status,
        'transaction': payment.transaction,
        'created_at': payment.created_at,
        'updated_at': payment.updated_at,
        'paid_by_user_name': payment.paid_by_user.name if payment.paid_by_user else None,
        'customer_name': customer_display_name,
        'guest_name': payment.order.guest_name,
        'table_number': payment.order.session.table.table_no if payment.order.session and payment.order.session.table else None,
        'order_type': payment.order.order_type,
        'order_status': payment.order.order_status
    }

async def get_payment_by_order_id(db: AsyncSession, order_id: int, user_id: str, user_type: str) -> Optional[Dict]:
    """Get payment details by order_id - CONVENIENCE FUNCTION"""
    stmt = (
        select(Payment)
        .where(Payment.order_id == order_id)
        .options(
            joinedload(Payment.order).joinedload(Orders.order_for_user),
            joinedload(Payment.paid_by_user),
            joinedload(Payment.order).joinedload(Orders.session).joinedload(TableSession.table)
        )
    )
    
    result = await db.execute(stmt)
    payment = result.scalar_one_or_none()
    
    if not payment:
        return None
    
    # Reuse the primary function logic
    return await get_payment_by_payment_id(db, payment.payment_id, user_id, user_type)

async def get_payments_by_role(
    db: AsyncSession,
    user_id: str,
    user_type: str,
    role: Optional[str],
    status: Optional[str],
    limit: int,
    offset: int = 0
) -> List[Dict]:
    """List payments filtered by role and status"""
    stmt = (
        select(Payment)
        .join(Orders, Payment.order_id == Orders.order_id)
        .options(
            joinedload(Payment.order).joinedload(Orders.order_for_user),
            joinedload(Payment.paid_by_user),
            joinedload(Payment.order).joinedload(Orders.session).joinedload(TableSession.table)
        )
        .order_by(desc(Payment.created_at))
        .limit(limit)
        .offset(offset)
    )
    
    # Role-based filtering
    if user_type == 'customer':
        stmt = stmt.where(Orders.order_for_user_id == user_id)
    elif user_type == 'employee' and role == 'waiter':
        stmt = stmt.where(Orders.placed_by_user_id == user_id)
    # admin/manager see all payments
    
    if status:
        stmt = stmt.where(Payment.payment_status == status)
    
    result = await db.execute(stmt)
    payments = result.scalars().all()
    
    resp = []
    for p in payments:
        # Build customer display name
        customer_display_name = None
        if p.order.order_for_user:
            customer_display_name = p.order.order_for_user.name
        elif p.order.guest_name:
            customer_display_name = f"{p.order.guest_name} (Guest)"
        
        resp.append({
            'payment_id': p.payment_id,  # ✅ Primary identifier
            'order_id': p.order_id,
            'payment_type': p.payment_type,
            'payment_method': p.payment_method,
            'amount': p.amount,
            'payment_status': p.payment_status,
            'transaction': p.transaction,
            'created_at': p.created_at,
            'customer_name': customer_display_name,
            'guest_name': p.order.guest_name,
            'table_number': p.order.session.table.table_no if p.order.session and p.order.session.table else None,
            'order_type': p.order.order_type
        })
    
    return resp

# ============ UPDATE OPERATIONS ============

async def update_payment_status_by_payment_id(db: AsyncSession, payment_id: int, new_status: str, transaction_id: str = None, user_id: str = None, user_role: str = None) -> int:
    """Update payment status by payment_id - PRIMARY FUNCTION"""
    try:
        payment_stmt = (
            select(Payment)
            .where(Payment.payment_id == payment_id)
            .options(joinedload(Payment.order))
        )
        payment_result = await db.execute(payment_stmt)
        payment = payment_result.scalar_one_or_none()
        
        if not payment:
            raise HTTPException(404, "Payment not found")
        
        # Validate status
        allowed_statuses = ['pending', 'completed', 'refunded']
        if new_status not in allowed_statuses:
            raise HTTPException(400, f"Invalid payment status: {new_status}")
        
        # Role-based access control
        if user_role and user_role not in ['admin', 'manager']:
            order = payment.order
            if not order or (order.order_for_user_id != user_id and not order.guest_name):
                raise HTTPException(403, "Access denied")
        
        # Update payment
        payment.payment_status = new_status
        if transaction_id:
            payment.transaction = transaction_id
        payment.updated_at = datetime.utcnow()
        
        # Update related order status if needed
        if new_status == 'completed' and payment.order.order_status == 'pending':
            payment.order.order_status = 'confirmed'
            payment.order.updated_at = datetime.utcnow()
            
            # Auto-assign chef
            chef_id = await get_available_chef(db)
            if chef_id:
                payment.order.chef_user_id = chef_id
        
        await db.commit()
        return payment.payment_id  # ✅ Return payment_id
        
    except Exception as e:
        await db.rollback()
        if isinstance(e, HTTPException):
            raise
        raise HTTPException(500, f"Payment status update failed: {str(e)}")

async def update_payment_status_by_order_id(db: AsyncSession, order_id: int, new_status: str, transaction_id: str = None, user_id: str = None, user_role: str = None) -> int:
    """Update payment status by order_id - CONVENIENCE FUNCTION"""
    # Get payment_id first, then use primary function
    payment_stmt = select(Payment.payment_id).where(Payment.order_id == order_id)
    result = await db.execute(payment_stmt)
    payment_id = result.scalar_one_or_none()
    
    if not payment_id:
        raise HTTPException(404, "Payment not found for this order")
    
    return await update_payment_status_by_payment_id(db, payment_id, new_status, transaction_id, user_id, user_role)

async def confirm_payment_by_payment_id(db: AsyncSession, payment_id: int, transaction_id: str, user_id: str) -> int:
    """Customer confirms online payment by payment_id - PRIMARY FUNCTION"""
    try:
        payment_stmt = (
            select(Payment)
            .where(Payment.payment_id == payment_id)
            .options(joinedload(Payment.order))
        )
        payment_result = await db.execute(payment_stmt)
        payment = payment_result.scalar_one_or_none()
        
        if not payment:
            raise HTTPException(404, "Payment not found")
        
        if payment.payment_type != 'online':
            raise HTTPException(400, "Only online payments need confirmation")
        
        if payment.payment_status != 'pending':
            raise HTTPException(400, "Payment is not pending confirmation")
        
        # Verify user owns this payment (including guest orders)
        order = payment.order
        if order.order_for_user_id != user_id and not order.guest_name:
            raise HTTPException(403, "Can only confirm your own payments")
        
        # Update payment and order
        payment.payment_status = 'completed'
        payment.transaction = transaction_id
        payment.updated_at = datetime.utcnow()
        
        order.order_status = 'confirmed'
        order.updated_at = datetime.utcnow()
        
        # Auto-assign chef
        chef_id = await get_available_chef(db)
        if chef_id:
            order.chef_user_id = chef_id
        
        await db.commit()
        return payment.payment_id  # ✅ Return payment_id
        
    except Exception as e:
        await db.rollback()
        if isinstance(e, HTTPException):
            raise
        raise HTTPException(500, f"Payment confirmation failed: {str(e)}")

async def confirm_payment_by_order_id(db: AsyncSession, order_id: int, transaction_id: str, user_id: str) -> int:
    """Customer confirms online payment by order_id - CONVENIENCE FUNCTION"""
    # Get payment_id first, then use primary function
    payment_stmt = select(Payment.payment_id).where(Payment.order_id == order_id)
    result = await db.execute(payment_stmt)
    payment_id = result.scalar_one_or_none()
    
    if not payment_id:
        raise HTTPException(404, "Payment not found for this order")
    
    return await confirm_payment_by_payment_id(db, payment_id, transaction_id, user_id)

async def process_refund_by_payment_id(db: AsyncSession, payment_id: int, refund_amount: Optional[Decimal], reason: str, processor_id: str) -> int:
    """Process payment refund by payment_id - PRIMARY FUNCTION"""
    try:
        payment_stmt = (
            select(Payment)
            .where(Payment.payment_id == payment_id)
            .options(joinedload(Payment.order))
        )
        payment_result = await db.execute(payment_stmt)
        payment = payment_result.scalar_one_or_none()
        
        if not payment:
            raise HTTPException(404, "Payment not found")
        
        if payment.payment_status != 'completed':
            raise HTTPException(400, "Can only refund completed payments")
        
        # Validate refund amount
        if refund_amount and refund_amount > payment.amount:
            raise HTTPException(400, "Refund amount cannot exceed payment amount")
        
        # Process refund
        payment.payment_status = 'refunded'
        payment.updated_at = datetime.utcnow()
        
        # Update order status
        order = payment.order
        if order:
            order.order_status = 'cancelled'
            order.updated_at = datetime.utcnow()
        
        await db.commit()
        return payment.payment_id  # ✅ Return payment_id
        
    except Exception as e:
        await db.rollback()
        if isinstance(e, HTTPException):
            raise
        raise HTTPException(500, f"Refund processing failed: {str(e)}")

# ============ HELPER FUNCTIONS ============

async def get_available_chef(db: AsyncSession) -> Optional[str]:
    """Get least busy active chef for auto-assignment"""
    active_orders = func.count(Orders.order_id).label('active_orders')
    stmt = (
        select(Employee.user_id, active_orders)
        .select_from(Employee)
        .outerjoin(
            Orders,
            and_(
                Employee.user_id == Orders.chef_user_id,
                Orders.order_status.in_(('confirmed', 'preparing'))
            )
        )
        .where(
            Employee.employee_type == 'chef',
            Employee.status == 'active'
        )
        .group_by(Employee.user_id)
        .order_by(active_orders.asc())
        .limit(1)
    )
    
    result = await db.execute(stmt)
    row = result.first()
    return row.user_id if row else None

# ============ STATISTICS ============

async def get_payment_stats(db: AsyncSession, user_id: str, user_type: str, role: str = None) -> Dict:
    """Get payment statistics based on user role"""
    base_query = select(Payment.payment_status, func.count(Payment.payment_id).label('count')).join(Orders)
    
    # Role-based filtering
    if user_type == 'customer':
        base_query = base_query.where(Orders.order_for_user_id == user_id)
    elif user_type == 'employee' and role == 'waiter':
        base_query = base_query.where(Orders.placed_by_user_id == user_id)
    # admin/manager see all
    
    base_query = base_query.group_by(Payment.payment_status)
    
    result = await db.execute(base_query)
    stats_raw = result.fetchall()
    
    stats = {
        'pending': 0,
        'completed': 0,
        'refunded': 0
    }
    
    for row in stats_raw:
        stats[row.payment_status] = row.count
    
    stats['total'] = sum(stats.values())
    
    # Revenue calculations
    if user_type in ['employee', 'customer']:
        revenue_query = select(func.sum(Payment.amount)).join(Orders).where(Payment.payment_status == 'completed')
        
        if user_type == 'customer':
            revenue_query = revenue_query.where(Orders.order_for_user_id == user_id)
        elif role == 'waiter':
            revenue_query = revenue_query.where(Orders.placed_by_user_id == user_id)
        
        revenue_result = await db.execute(revenue_query)
        stats['total_revenue'] = _to_decimal(revenue_result.scalar())
    
    return stats

async def get_pending_payments(db: AsyncSession, user_id: str, user_role: str, limit: int = 50) -> List[Dict]:
    """Get orders with pending payments"""
    stmt = (
        select(Payment)
        .join(Orders, Payment.order_id == Orders.order_id)
        .where(Payment.payment_status == 'pending')
        .options(
            joinedload(Payment.order).joinedload(Orders.order_for_user),
            joinedload(Payment.order).joinedload(Orders.session).joinedload(TableSession.table)
        )
        .order_by(desc(Payment.created_at))
        .limit(limit)
    )
    
    # Filter by waiter if needed
    if user_role == 'waiter':
        stmt = stmt.where(Orders.placed_by_user_id == user_id)
    
    result = await db.execute(stmt)
    payments = result.scalars().all()
    
    resp = []
    for p in payments:
        # Build customer display name
        customer_display_name = None
        if p.order.order_for_user:
            customer_display_name = p.order.order_for_user.name
        elif p.order.guest_name:
            customer_display_name = f"{p.order.guest_name} (Guest)"
        
        resp.append({
            'payment_id': p.payment_id,  # ✅ Primary identifier
            'order_id': p.order_id,
            'amount': p.amount,
            'payment_method': p.payment_method,
            'payment_type': p.payment_type,
            'created_at': p.created_at,
            'customer_name': customer_display_name,
            'guest_name': p.order.guest_name,
            'table_number': p.order.session.table.table_no if p.order.session and p.order.session.table else None,
            'order_type': p.order.order_type
        })
    
    return resp
