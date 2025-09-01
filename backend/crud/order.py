from sqlalchemy import select, update, delete, func, and_, or_, desc, asc
from sqlalchemy.orm import selectinload, joinedload
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException
from models.models import (
    Orders, OrderItems, Payment, Delivery, MenuItems, RestaurantTable,
    TableSession, Employee, User, CartItems
)
from datetime import datetime
from typing import List, Dict, Optional, Any, Tuple
from decimal import Decimal



# ============ UTILS ============

def _to_decimal(value: Any) -> Decimal:
    # Always construct Decimal from str to avoid float precision issues
    return Decimal(str(value or 0))

# ============ AUTO-ASSIGN CHEF ============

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

# ============ CREATE OPERATIONS ============

async def checkout_cart_to_pending_order(db: AsyncSession, user_id: str, order_data: dict) -> Dict:
    """Customer checkout: cart → pending order"""
    try:
        # Validate cart exists
        cart_stmt = select(CartItems).where(CartItems.customer_user_id == user_id)
        cart_result = await db.execute(cart_stmt)
        cart_items = cart_result.scalars().all()
        if not cart_items:
            raise HTTPException(400, "Cart is empty")

        # Calculate total amount
        total_stmt = (
            select(func.sum(CartItems.quantity * MenuItems.price))
            .select_from(CartItems)
            .join(MenuItems, CartItems.menu_item_id == MenuItems.item_id)
            .where(CartItems.customer_user_id == user_id)
        )
        total_result = await db.execute(total_stmt)
        total_amount = _to_decimal(total_result.scalar())

        # Handle table session for dine-in
        session_id = None
        if order_data['order_type'] == 'dine-in':
            table_id = order_data.get('table_id')
            if not table_id:
                raise HTTPException(400, "Table ID required for dine-in orders")
            session_id = await _handle_table_session(db, table_id)

        # Create order
        order = Orders(
            order_type=order_data['order_type'],
            order_status='pending',
            placed_by_user_id=user_id,
            order_for_user_id=user_id,
            session_id=session_id
        )
        db.add(order)
        await db.flush()

        # Insert order items
        await _insert_order_items_from_cart(db, order.order_id, cart_items)

        # Insert payment record
        payment = await _insert_payment_record(db, order.order_id, order_data, total_amount, user_id)

        # Handle delivery orders
        if order_data['order_type'] == 'delivery':
            if order_data['payment_type'] != 'online':
                raise HTTPException(400, "Delivery orders must be paid online")
            delivery_address = order_data.get('delivery_address')
            if not delivery_address:
                raise HTTPException(400, "Delivery address is required for delivery orders")
            await _insert_delivery_record(db, order.order_id, delivery_address)

        # Clear cart
        await _clear_cart(db, user_id)

        await db.commit()

        message = (
            "Order created. Please confirm payment with transaction ID."
            if order_data['payment_type'] == 'online'
            else "Order created. Awaiting staff approval."
        )
        return {'order': order, 'payment': payment, 'total_amount': total_amount, 'message': message}
    except Exception as e:
        await db.rollback()
        if isinstance(e, HTTPException):
            raise
        raise HTTPException(500, f"Checkout failed: {str(e)}")

async def insert_waiter_order(db: AsyncSession, waiter_id: str, order_data: dict) -> Dict:
    """Insert new order created by waiter - CORRECTED VERSION"""
    try:
        customer_id = order_data.get('customer_id')
        guest_name = order_data.get('guest_name')
        
        # Clean up invalid customer IDs
        if customer_id in [None, '', 'string', 'null']:
            customer_id = None
            
        if not customer_id and not guest_name:
            raise HTTPException(400, "Either customer_id or guest_name is required")

        # Validate customer exists if provided
        if customer_id:
            customer_stmt = select(User).where(
                User.user_id == customer_id,
                User.user_type == 'customer'
            )
            customer_result = await db.execute(customer_stmt)
            if not customer_result.scalar_one_or_none():
                raise HTTPException(400, f"Customer {customer_id} not found")

        # ✅ HANDLE TABLE SESSION UPFRONT (FIXED SESSION_ID LOGIC)
        session_id = None
        if order_data['order_type'] == 'dine-in':
            table_id = order_data.get('table_id')
            if not table_id:
                raise HTTPException(400, "Table ID required for dine-in orders")
            session_id = await _handle_table_session(db, table_id)

        # ✅ CREATE ORDER WITH CORRECT STATUS AND SESSION_ID
        order = Orders(
            order_type=order_data['order_type'],
            order_status='confirmed',  # ✅ Auto-confirmed (waiter approved)
            placed_by_user_id=waiter_id,
            order_for_user_id=customer_id,
            guest_name=guest_name,
            approved_by=waiter_id,  # ✅ Waiter auto-approves
            session_id=session_id  # ✅ Set correctly from the beginning
        )

        db.add(order)
        await db.flush()

        # Insert order items
        items_list = [{'menu_item_id': it['menu_item_id'], 'quantity': it['quantity']} 
                      for it in order_data['items']]
        total_amount = await _insert_order_items_from_list(db, order.order_id, items_list)

        # Insert payment
        payment = await _insert_payment_record(
            db, order.order_id, order_data, total_amount,
            customer_id or waiter_id
        )

        # ✅ HANDLE PAYMENT TIMING (FIXED PAYMENT LOGIC)
        payment_made_instantly = order_data.get('payment_made_instantly', False)
        
        if payment_made_instantly:
            # SCENARIO 1: Customer paid during order placement
            payment.payment_status = 'completed'
            if order_data.get('transaction_id'):
                payment.transaction = order_data['transaction_id']
        else:
            # SCENARIO 2: Customer will pay later (most common)
            payment.payment_status = 'pending'

        # ✅ AUTO-ASSIGN CHEF since order is confirmed
        chef_id = await get_available_chef(db)
        if chef_id:
            order.chef_user_id = chef_id

        await db.commit()
        return {'order': order, 'payment': payment, 'total_amount': total_amount}

    except Exception as e:
        await db.rollback()
        if isinstance(e, HTTPException):
            raise
        raise HTTPException(500, f"Order creation failed: {str(e)}")


# ============ UPDATE OPERATIONS ============

async def update_order_details(db: AsyncSession, order_id: int, update_data: dict, user_id: str, user_type: str) -> Optional[Dict]:
    """Update order details (delivery address, notes, order type)"""
    try:
        order = await db.get(Orders, order_id)
        if not order:
            raise HTTPException(404, "Order not found")

        # Access control
        if user_type == 'customer':
            if order.order_for_user_id != user_id:
                raise HTTPException(403, "Can only update your own orders")
            if order.order_status != 'pending':
                raise HTTPException(400, "Can only update pending orders")
            allowed_fields = ['delivery_address']
        elif user_type == 'employee':
            allowed_fields = ['delivery_address', 'order_type']
        else:
            raise HTTPException(403, "Access denied")

        updated_delivery = False
        if 'delivery_address' in update_data and update_data['delivery_address']:
            if order.order_type != 'delivery':
                raise HTTPException(400, "Delivery address only applies to delivery orders")
            await _update_delivery_address(db, order_id, update_data['delivery_address'])
            updated_delivery = True

        if 'order_type' in update_data and update_data['order_type']:
            new_type = update_data['order_type']
            if order.order_status != 'pending':
                raise HTTPException(400, "Can only change order_type for pending orders")
            order.order_type = new_type

        order.updated_at = datetime.utcnow()
        await db.commit()
        return await get_order_details(db, order_id, user_id, user_type)
    except Exception as e:
        await db.rollback()
        if isinstance(e, HTTPException):
            raise
        raise HTTPException(500, f"Order update failed: {str(e)}")

async def update_order_items(db: AsyncSession, order_id: int, items_data: List[dict], user_id: str, user_type: str) -> bool:
    """Update order items (replace all items)"""
    try:
        order = await db.get(Orders, order_id)
        if not order:
            raise HTTPException(404, "Order not found")

        # Access control
        if user_type == 'customer' and order.order_for_user_id != user_id:
            raise HTTPException(403, "Can only update your own orders")
        if order.order_status != 'pending':
            raise HTTPException(400, "Can only update items for pending orders")

        # Delete existing order items
        await db.execute(delete(OrderItems).where(OrderItems.order_id == order_id))

        # Insert new order items
        total_amount = await _insert_order_items_from_list(db, order_id, items_data)

        # Update payment amount
        await _update_payment_amount(db, order_id, total_amount)

        order.updated_at = datetime.utcnow()
        await db.commit()
        return True
    except Exception as e:
        await db.rollback()
        raise HTTPException(500, f"Failed to update order items: {str(e)}")

async def update_single_order_item(db: AsyncSession, order_id: int, menu_item_id: int, new_quantity: int, user_id: str, user_type: str) -> bool:
    """Update quantity of a single order item"""
    try:
        order = await db.get(Orders, order_id)
        if not order:
            raise HTTPException(404, "Order not found")
        if user_type == 'customer' and order.order_for_user_id != user_id:
            raise HTTPException(403, "Access denied")
        if order.order_status != 'pending':
            raise HTTPException(400, "Can only update pending orders")

        if new_quantity <= 0:
            # Remove item
            await db.execute(
                delete(OrderItems).where(
                    and_(
                        OrderItems.order_id == order_id,
                        OrderItems.menu_item_id == menu_item_id
                    )
                )
            )
        else:
            # Update quantity
            stmt = (
                update(OrderItems)
                .where(
                    and_(
                        OrderItems.order_id == order_id,
                        OrderItems.menu_item_id == menu_item_id
                    )
                )
                .values(quantity=new_quantity)
            )
            result = await db.execute(stmt)
            if result.rowcount == 0:
                # Item doesn't exist, insert new
                menu_item = await db.get(MenuItems, menu_item_id)
                if not menu_item:
                    raise HTTPException(404, f"Menu item {menu_item_id} not found")
                order_item = OrderItems(
                    order_id=order_id,
                    menu_item_id=menu_item_id,
                    quantity=new_quantity
                )
                db.add(order_item)

        # Recalculate total and update payment
        await _recalculate_and_update_payment(db, order_id)

        order.updated_at = datetime.utcnow()
        await db.commit()
        return True
    except Exception as e:
        await db.rollback()
        raise HTTPException(500, f"Failed to update order item: {str(e)}")

async def update_order_status(db: AsyncSession, order_id: int, new_status: str, user_id: str, user_role: str) -> bool:
    """Update order status with role-based validation"""
    order = await db.get(Orders, order_id)
    if not order:
        raise HTTPException(404, "Order not found")

    current_status = order.order_status

    # Role-based status transition validation
    if user_role == 'chef':
        if order.chef_user_id != user_id:
            raise HTTPException(403, "Not assigned to this order")
        allowed_transitions = {
            'confirmed': ['preparing'],
            'preparing': ['served'],
            'served': []
        }
    else:  # waiter, manager, admin
        allowed_transitions = {
            'pending': ['confirmed', 'cancelled'],
            'confirmed': ['cancelled'],
            'preparing': ['cancelled'],
            'served': ['completed', 'cancelled'],
            'completed': [],
            'cancelled': []
        }

    if new_status not in allowed_transitions.get(current_status, []):
        raise HTTPException(400, f"Invalid status transition from {current_status} to {new_status}")

    order.order_status = new_status
    order.updated_at = datetime.utcnow()

    # Handle completion
    if new_status == 'completed':
        if order.session_id:
            await _end_session_if_no_pending_orders(db, order.session_id)

    await db.commit()
    return True

async def bulk_update_order_status(db: AsyncSession, order_ids: List[int], new_status: str, user_id: str, user_role: str) -> Dict:
    """Bulk update order status for multiple orders"""
    try:
        updated_count = 0
        failed_orders = []
        for oid in order_ids:
            try:
                await update_order_status(db, oid, new_status, user_id, user_role)
                updated_count += 1
            except HTTPException as e:
                failed_orders.append({'order_id': oid, 'error': str(e.detail)})
        return {
            'updated_count': updated_count,
            'total_count': len(order_ids),
            'failed_orders': failed_orders
        }
    except Exception as e:
        raise HTTPException(500, f"Bulk update failed: {str(e)}")

async def update_payment_info(db: AsyncSession, order_id: int, payment_data: dict, user_id: str, user_role: str) -> bool:
    """Update payment information"""
    try:
        payment_stmt = select(Payment).where(Payment.order_id == order_id)
        payment_result = await db.execute(payment_stmt)
        payment = payment_result.scalar_one_or_none()
        if not payment:
            raise HTTPException(404, "Payment record not found")

        # Role-based access control
        if user_role not in ['admin', 'manager']:
            order = await db.get(Orders, order_id)
            if not order or order.order_for_user_id != user_id:
                raise HTTPException(403, "Access denied")

        # Update payment fields
        if 'payment_status' in payment_data and payment_data['payment_status']:
            payment.payment_status = payment_data['payment_status']
        if 'transaction_id' in payment_data and payment_data['transaction_id']:
            payment.transaction = payment_data['transaction_id']

        payment.updated_at = datetime.utcnow()
        await db.commit()
        return True
    except Exception as e:
        await db.rollback()
        raise HTTPException(500, f"Payment update failed: {str(e)}")

async def assign_chef_to_order(db: AsyncSession, order_id: int, chef_id: str, assigner_id: str) -> bool:
    """Assign chef to order"""
    order = await db.get(Orders, order_id)
    if not order:
        raise HTTPException(404, "Order not found")
    if order.order_status not in ['confirmed', 'preparing']:
        raise HTTPException(400, "Can only assign chef to confirmed or preparing orders")

    # Validate chef
    chef = await db.get(Employee, chef_id)
    if not chef or chef.employee_type != 'chef' or chef.status != 'active':
        raise HTTPException(400, "Invalid chef selected")

    order.chef_user_id = chef_id
    order.updated_at = datetime.utcnow()
    await db.commit()
    return True

async def update_delivery_info(db: AsyncSession, order_id: int, delivery_data: dict, user_id: str, user_role: str) -> bool:
    """Update delivery information"""
    try:
        delivery = await db.get(Delivery, order_id)
        if not delivery:
            raise HTTPException(404, "Delivery record not found")

        # Role-based access control
        if user_role not in ['admin', 'manager', 'waiter']:
            order = await db.get(Orders, order_id)
            if not order or order.order_for_user_id != user_id:
                raise HTTPException(403, "Access denied")

        # Update delivery fields
        for field in ['address', 'status', 'delivery_time']:
            if field in delivery_data and getattr(delivery, field, None) != delivery_data[field]:
                setattr(delivery, field, delivery_data[field])

        await db.commit()
        return True
    except Exception as e:
        await db.rollback()
        raise HTTPException(500, f"Delivery update failed: {str(e)}")

# ============ CONFIRMATION AND APPROVAL OPERATIONS ============

async def confirm_online_payment(db: AsyncSession, user_id: str, order_id: int, transaction_id: str) -> bool:
    """Customer confirms online payment with transaction ID"""
    try:
        order = await db.get(Orders, order_id)
        if not order:
            raise HTTPException(404, "Order not found")
        if order.order_for_user_id != user_id:
            raise HTTPException(403, "Can only confirm payment for your own orders")
        if order.order_status != 'pending':
            raise HTTPException(400, "Order is not pending payment confirmation")

        payment_stmt = select(Payment).where(Payment.order_id == order_id)
        payment_result = await db.execute(payment_stmt)
        payment = payment_result.scalar_one_or_none()
        if not payment or payment.payment_type != 'online' or payment.payment_status != 'pending':
            raise HTTPException(400, "Invalid payment state for confirmation")

        # Confirm payment
        payment.payment_status = 'completed'
        payment.transaction = transaction_id
        payment.updated_at = datetime.utcnow()

        # Confirm order and auto-assign chef
        order.order_status = 'confirmed'
        order.updated_at = datetime.utcnow()

        chef_id = await get_available_chef(db)
        if chef_id:
            order.chef_user_id = chef_id

        await db.commit()
        return True
    except Exception as e:
        await db.rollback()
        if isinstance(e, HTTPException):
            raise
        raise HTTPException(500, f"Payment confirmation failed: {str(e)}")

async def approve_order(db: AsyncSession, order_id: int, approver_id: str) -> bool:
    """Staff approves pending order"""
    order = await db.get(Orders, order_id)
    if not order or order.order_status != 'pending':
        raise HTTPException(400, "Invalid order to approve")

    payment_stmt = select(Payment).where(Payment.order_id == order_id)
    payment_result = await db.execute(payment_stmt)
    payment = payment_result.scalar_one_or_none()
    if payment and payment.payment_type == 'online':
        raise HTTPException(400, "Online payments must be confirmed by customer with transaction ID")

    order.order_status = 'confirmed'
    order.approved_by = approver_id
    order.updated_at = datetime.utcnow()

    if payment and payment.payment_type == 'offline':
        payment.payment_status = 'completed'
        payment.updated_at = datetime.utcnow()

    chef_id = await get_available_chef(db)
    if chef_id:
        order.chef_user_id = chef_id

    await db.commit()
    return True

# ============ DELETE/CANCEL OPERATIONS ============

async def cancel_order(db: AsyncSession, order_id: int, user_id: str, user_type: str, reason: str = None) -> bool:
    """Cancel order with proper validation"""
    order = await db.get(Orders, order_id)
    if not order:
        raise HTTPException(404, "Order not found")

    # Access control
    if user_type == 'customer' and order.order_for_user_id != user_id:
        raise HTTPException(403, "Can only cancel your own orders")
    if order.order_status in ['completed', 'cancelled']:
        raise HTTPException(400, f"Cannot cancel {order.order_status} order")
    if order.order_status == 'preparing' and user_type == 'customer':
        raise HTTPException(400, "Order is being prepared. Contact staff to cancel.")

    # Cancel order
    order.order_status = 'cancelled'
    order.updated_at = datetime.utcnow()

    # Handle refund
    pay_res = await db.execute(select(Payment).where(Payment.order_id == order_id))
    payment_obj = pay_res.scalar_one_or_none()
    if payment_obj and payment_obj.payment_status == 'completed':
        payment_obj.payment_status = 'refunded'
        payment_obj.updated_at = datetime.utcnow()

    # Free table session
    if order.session_id:
        await _end_session_if_no_pending_orders(db, order.session_id)

    await db.commit()
    return True

# ============ READ OPERATIONS ============

async def get_order_details(db: AsyncSession, order_id: int, user_id: str, user_type: str) -> Optional[Dict]:
    """Get detailed order information"""
    stmt = (
        select(Orders)
        .where(Orders.order_id == order_id)
        .options(
            selectinload(Orders.Order_Items).selectinload(OrderItems.menu_item),
            selectinload(Orders.Payment),
            joinedload(Orders.order_for_user),
            joinedload(Orders.chef_user),
            joinedload(Orders.placed_by_user),
            joinedload(Orders.Employee_),  # approved_by
            joinedload(Orders.session).joinedload(TableSession.table),
        )
    )
    result = await db.execute(stmt)
    order = result.scalar_one_or_none()
    if not order:
        return None

    # Access control for customers
    if user_type == 'customer' and order.order_for_user_id != user_id:
        return None

    # Build response
    items = []
    for oi in order.Order_Items:
        items.append({
            'item_id': oi.menu_item_id,
            'item_name': oi.menu_item.item_name if oi.menu_item else None,
            'quantity': oi.quantity,
            'unit_price': oi.menu_item.price if oi.menu_item else Decimal('0.00'),
            'total_price': _to_decimal(oi.quantity) * _to_decimal(oi.menu_item.price if oi.menu_item else 0)
        })

    payment = order.Payment if order.Payment else None
    if payment is None: 
        raise HTTPException(500, "Payment missing for order")
    
    delivery_address = None
    if order.order_type == 'delivery':
        delivery_row = await db.get(Delivery, order.order_id)
        delivery_address = delivery_row.address if delivery_row else None
    
    # Convert SQLAlchemy Payment to Pydantic PaymentInfoResponse
    from api.order.schema import PaymentInfoResponse  # Import here, not at module level
    payment_response = PaymentInfoResponse.model_validate(payment)

    return {
        'order_id': order.order_id,
        'order_type': order.order_type,
        'order_status': order.order_status,
        'created_at': order.created_at,
        'updated_at': order.updated_at,
        'items': items,
        'payment': payment_response,  # Use the validated Pydantic object
        'table_number': order.session.table.table_no if order.session and order.session.table else None,
        'delivery_address': delivery_address,
        'total_amount': payment.amount if payment else Decimal('0.00'),
        'customer_name': order.order_for_user.name if order.order_for_user else order.guest_name,
        'chef_name': order.chef_user.name if order.chef_user else None,
        'placed_by_name': order.placed_by_user.name if order.placed_by_user else None,
        'approved_by_name': order.Employee_.name if order.Employee_ else None,
        'guest_name': order.guest_name
    }

async def get_orders_by_role(
    db: AsyncSession,
    user_id: str,
    user_type: str,
    role: Optional[str],
    status: Optional[str],
    limit: int,
    offset: int = 0
) -> List[Dict]:
    """List orders filtered by role and status"""
    stmt = (
        select(Orders)
        .options(
            joinedload(Orders.order_for_user),
            joinedload(Orders.chef_user),
            joinedload(Orders.session).joinedload(TableSession.table),
            selectinload(Orders.Payment),
        )
        .order_by(desc(Orders.created_at))
        .limit(limit)
        .offset(offset)
    )

    if user_type == 'customer':
        stmt = stmt.where(Orders.order_for_user_id == user_id)
    elif user_type == 'employee':
        if role == 'chef':
            stmt = stmt.where(Orders.chef_user_id == user_id)
        elif role == 'waiter':
            stmt = stmt.where(
                or_(
                    Orders.placed_by_user_id == user_id,
                    Orders.order_status.in_(('confirmed', 'preparing', 'served'))
                )
            )
        # admin/manager see all orders

    if status:
        stmt = stmt.where(Orders.order_status == status)

    result = await db.execute(stmt)
    orders = result.scalars().all()

    resp: List[Dict] = []
    for o in orders:
        payment = o.Payment if o.Payment else None
        resp.append({
            'order_id': o.order_id,
            'order_type': o.order_type,
            'order_status': o.order_status,
            'created_at': o.created_at,
            'updated_at': o.updated_at,
            'customer_name': o.order_for_user.name if o.order_for_user else None,
            'chef_name': o.chef_user.name if o.chef_user else None,
            'table_number': o.session.table.table_no if o.session and o.session.table else None,
            'total_amount': payment.amount if payment else Decimal('0.00'),
            'payment_status': payment.payment_status if payment else 'pending',
        })
    return resp

# ============ DASHBOARD AND STATISTICS ============

async def get_order_stats_by_role(db: AsyncSession, user_id: str, user_type: str, role: str = None) -> Dict:
    """Get order statistics based on user role"""
    base_query = select(Orders.order_status, func.count(Orders.order_id).label('count'))

    # Role-based filtering
    if user_type == 'customer':
        base_query = base_query.where(Orders.order_for_user_id == user_id)
    elif user_type == 'employee':
        if role == 'chef':
            base_query = base_query.where(Orders.chef_user_id == user_id)
        elif role == 'waiter':
            base_query = base_query.where(
                or_(
                    Orders.placed_by_user_id == user_id,
                    Orders.order_status.in_(('confirmed', 'preparing', 'served'))
                )
            )
        # admin/manager see all orders

    base_query = base_query.group_by(Orders.order_status)
    result = await db.execute(base_query)
    stats_raw = result.fetchall()

    stats = {
        'pending': 0,
        'confirmed': 0,
        'preparing': 0,
        'served': 0,
        'completed': 0,
        'cancelled': 0
    }
    for row in stats_raw:
        stats[row.order_status] = row.count
    stats['total'] = sum(stats.values())
    return stats

# ============ HELPER FUNCTIONS ============

async def _insert_order_items_from_cart(db: AsyncSession, order_id: int, cart_items: List[CartItems]) -> None:
    """Insert order items from cart items"""
    for cart_item in cart_items:
        order_item = OrderItems(
            order_id=order_id,
            menu_item_id=cart_item.menu_item_id,
            quantity=cart_item.quantity
        )
        db.add(order_item)

async def _insert_order_items_from_list(db: AsyncSession, order_id: int, items_data: List[dict]) -> Decimal:
    """Insert order items from list and return total amount"""
    total_amount = Decimal('0.00')
    for item_data in items_data:
        menu_item = await db.get(MenuItems, item_data['menu_item_id'])
        if not menu_item:
            raise HTTPException(404, f"Menu item {item_data['menu_item_id']} not found")
        order_item = OrderItems(
            order_id=order_id,
            menu_item_id=item_data['menu_item_id'],
            quantity=item_data['quantity']
        )
        db.add(order_item)
        total_amount += _to_decimal(menu_item.price) * _to_decimal(item_data['quantity'])
    return total_amount

async def _insert_payment_record(db: AsyncSession, order_id: int, order_data: dict, amount: Decimal, user_id: str) -> Payment:
    """Insert payment record"""
    payment = Payment(
        order_id=order_id,
        payment_type=order_data['payment_type'],
        payment_method=order_data['payment_method'],
        amount=amount,
        paid_by_user_id=user_id,
        payment_status='pending'
    )
    db.add(payment)
    return payment

async def _insert_delivery_record(db: AsyncSession, order_id: int, address: str) -> None:
    """Insert delivery record"""
    delivery = Delivery(
        order_id=order_id,
        address=address,
        status='Pending'
    )
    db.add(delivery)

async def _clear_cart(db: AsyncSession, user_id: str) -> None:
    """Clear user's cart"""
    await db.execute(delete(CartItems).where(CartItems.customer_user_id == user_id))

async def _update_delivery_address(db: AsyncSession, order_id: int, new_address: str) -> None:
    """Update delivery address"""
    await db.execute(
        update(Delivery)
        .where(Delivery.order_id == order_id)
        .values(address=new_address)
    )

async def _update_payment_amount(db: AsyncSession, order_id: int, new_amount: Decimal) -> None:
    """Update payment amount"""
    await db.execute(
        update(Payment)
        .where(Payment.order_id == order_id)
        .values(amount=new_amount, updated_at=datetime.utcnow())
    )

async def _recalculate_and_update_payment(db: AsyncSession, order_id: int) -> None:
    """Recalculate order total and update payment"""
    total_stmt = (
        select(func.sum(OrderItems.quantity * MenuItems.price))
        .select_from(OrderItems)
        .join(MenuItems, OrderItems.menu_item_id == MenuItems.item_id)
        .where(OrderItems.order_id == order_id)
    )
    result = await db.execute(total_stmt)
    total_amount = _to_decimal(result.scalar())
    await _update_payment_amount(db, order_id, total_amount)

async def _handle_table_session(db: AsyncSession, table_id: int) -> int:
    """Create or reuse active table session"""
    session_stmt = (
        select(TableSession)
        .where(TableSession.table_id == table_id, TableSession.end_time.is_(None))
    )
    session_result = await db.execute(session_stmt)
    existing_session = session_result.scalar_one_or_none()
    if existing_session:
        return existing_session.session_id

    table = await db.get(RestaurantTable, table_id)
    if not table or table.status != 'available':
        raise HTTPException(400, "Table not available")

    session = TableSession(table_id=table_id, start_time=datetime.utcnow())
    table.status = 'occupied'
    db.add(session)
    await db.flush()
    return session.session_id

async def _end_session_if_no_pending_orders(db: AsyncSession, session_id: int):
    """End table session if no pending orders remain"""
    pending_stmt = (
        select(func.count(Orders.order_id))
        .where(
            Orders.session_id == session_id,
            Orders.order_status.in_(('pending', 'confirmed', 'preparing', 'served'))
        )
    )
    pending_result = await db.execute(pending_stmt)
    pending_count = pending_result.scalar()
    if pending_count == 0:
        session = await db.get(TableSession, session_id)
        if session and not session.end_time:
            session.end_time = datetime.utcnow()
            # Free table
            table = await db.get(RestaurantTable, session.table_id)
            if table:
                table.status = 'available'

# ============ SESSION-BASED ORDER OPERATIONS ============

async def add_customer_cart_to_session(
    db: AsyncSession,
    session_id: int,
    user_id: str,
    order_data: dict
) -> Dict:
    """Customer adds their cart to an existing table session"""
    try:
        # Validate session exists and is active
        session = await _validate_active_session(db, session_id)
        
        # Validate cart exists and calculate total
        cart_items, total_amount = await _validate_and_calculate_cart(db, user_id)
        
        # Create order linked to existing session
        order = Orders(
            order_type='dine-in',  # Must be dine-in for table sessions
            order_status='pending',
            placed_by_user_id=user_id,
            order_for_user_id=user_id,
            session_id=session_id
        )
        
        db.add(order)
        await db.flush()
        
        # Insert order items and payment
        await _insert_order_items_from_cart(db, order.order_id, cart_items)
        payment = await _insert_payment_record(db, order.order_id, order_data, total_amount, user_id)
        await _clear_cart(db, user_id)
        
        await db.commit()
        
        message = (
            "Order added to session. Please confirm payment with transaction ID."
            if order_data['payment_type'] == 'online'
            else "Order added to session. Awaiting staff approval."
        )
        
        return {
            'order': order,
            'payment': payment,
            'total_amount': total_amount,
            'session_id': session_id,
            'message': message
        }
        
    except Exception as e:
        await db.rollback()
        if isinstance(e, HTTPException):
            raise
        raise HTTPException(500, f"Failed to add cart to session: {str(e)}")

async def add_waiter_order_to_session(
    db: AsyncSession,
    session_id: int,
    waiter_id: str,
    order_data: dict
) -> Dict:
    """Waiter adds order to existing table session"""
    try:
        # Validate session exists and is active
        session = await _validate_active_session(db, session_id)
        
        # Validate customer/guest info
        customer_id = order_data.get('customer_id')
        guest_name = order_data.get('guest_name')
        
        if not customer_id and not guest_name:
            raise HTTPException(400, "Either customer_id or guest_name is required")
        
        # Create order linked to existing session
        order = Orders(
            order_type='dine-in',
            order_status='pending',
            placed_by_user_id=waiter_id,
            order_for_user_id=customer_id,
            session_id=session_id
        )
        
        db.add(order)
        await db.flush()
        
        # Insert order items and payment
        items_list = [{'menu_item_id': it['menu_item_id'], 'quantity': it['quantity']} for it in order_data['items']]
        total_amount = await _insert_order_items_from_list(db, order.order_id, items_list)
        payment = await _insert_payment_record(db, order.order_id, order_data, total_amount, customer_id or waiter_id)
        
        # Handle waiter-provided transaction ID for online payments
        if order_data['payment_type'] == 'online' and order_data.get('transaction_id'):
            payment.payment_status = 'completed'
            payment.transaction = order_data['transaction_id']
            order.order_status = 'confirmed'
            order.approved_by = waiter_id
            
            # Auto-assign chef if confirmed
            chef_id = await get_available_chef(db)
            if chef_id:
                order.chef_user_id = chef_id
        
        await db.commit()
        
        return {
            'order': order,
            'payment': payment,
            'total_amount': total_amount,
            'session_id': session_id,
            'message': f"Order added to session {session_id}"
        }
        
    except Exception as e:
        await db.rollback()
        if isinstance(e, HTTPException):
            raise
        raise HTTPException(500, f"Failed to add order to session: {str(e)}")

async def get_session_info(db: AsyncSession, session_id: int, user_id: str, user_type: str) -> Optional[Dict]:
    """Get detailed information about a table session"""
    # Get session with table info
    session_stmt = (
        select(TableSession)
        .where(TableSession.session_id == session_id)
        .options(joinedload(TableSession.table))
    )
    
    session_result = await db.execute(session_stmt)
    session = session_result.scalar_one_or_none()
    
    if not session:
        return None
    
    # Get all orders for this session
    orders_stmt = (
        select(Orders)
        .where(Orders.session_id == session_id)
        .options(
            joinedload(Orders.order_for_user),
            joinedload(Orders.chef_user),
            selectinload(Orders.Payment)
        )
        .order_by(desc(Orders.created_at))
    )
    
    orders_result = await db.execute(orders_stmt)
    orders = orders_result.scalars().all()
    
    # Filter orders for customers (only their own orders)
    if user_type == "customer":
        orders = [o for o in orders if o.order_for_user_id == user_id]
    
    # Build order list response
    session_orders = []
    for o in orders:
        payment = o.Payment if o.Payment else None
        session_orders.append({
            'order_id': o.order_id,
            'order_type': o.order_type,
            'order_status': o.order_status,
            'created_at': o.created_at,
            'updated_at': o.updated_at,
            'customer_name': o.order_for_user.name if o.order_for_user else None,
            'chef_name': o.chef_user.name if o.chef_user else None,
            'table_number': session.table.table_no if session.table else None,
            'total_amount': payment.amount if payment else Decimal('0.00'),
            'payment_status': payment.payment_status if payment else 'pending'
        })
    
    return {
        'session_id': session.session_id,
        'table_id': session.table_id,
        'table_no': session.table.table_no if session.table else None,
        'start_time': session.start_time,
        'is_active': session.end_time is None,
        'total_orders': len(session_orders),
        'session_orders': session_orders
    }

# ============ SESSION HELPER FUNCTIONS ============

async def _validate_active_session(db: AsyncSession, session_id: int) -> TableSession:
    """Validate that session exists and is active"""
    session_stmt = (
        select(TableSession)
        .where(
            TableSession.session_id == session_id,
            TableSession.end_time.is_(None)
        )
        .options(joinedload(TableSession.table))
    )
    
    session_result = await db.execute(session_stmt)
    session = session_result.scalar_one_or_none()
    
    if not session:
        raise HTTPException(404, "Active table session not found")
    
    return session

async def _validate_and_calculate_cart(db: AsyncSession, user_id: str) -> Tuple[List, Decimal]:
    """Validate cart exists and calculate total amount"""
    # Validate cart exists
    cart_stmt = select(CartItems).where(CartItems.customer_user_id == user_id)
    cart_result = await db.execute(cart_stmt)
    cart_items = cart_result.scalars().all()
    
    if not cart_items:
        raise HTTPException(400, "Cart is empty")
    
    # Calculate total amount
    total_stmt = (
        select(func.sum(CartItems.quantity * MenuItems.price))
        .select_from(CartItems)
        .join(MenuItems, CartItems.menu_item_id == MenuItems.item_id)
        .where(CartItems.customer_user_id == user_id)
    )
    total_result = await db.execute(total_stmt)
    total_amount = _to_decimal(total_result.scalar())
    
    return cart_items, total_amount

async def get_user_active_session(db: AsyncSession, user_id: str) -> Optional[int]:
    """Get customer's active session ID if they have one"""
    stmt = (
        select(TableSession.session_id)
        .select_from(TableSession)
        .join(Orders, Orders.session_id == TableSession.session_id)
        .where(
            Orders.order_for_user_id == user_id,
            TableSession.end_time.is_(None),
            Orders.order_status.in_(['pending', 'confirmed', 'preparing', 'served'])
        )
        .limit(1)
    )
    
    result = await db.execute(stmt)
    return result.scalar_one_or_none()

async def collect_payment_for_order(db: AsyncSession, order_id: int, payment_data: dict, collector_id: str) -> bool:
    """Collect payment from customer for pending payment orders"""
    try:
        # Get payment record
        payment_stmt = select(Payment).where(Payment.order_id == order_id)
        payment_result = await db.execute(payment_stmt)
        payment = payment_result.scalar_one_or_none()
        
        if not payment:
            raise HTTPException(404, "Payment record not found")
        
        if payment.payment_status != 'pending':
            raise HTTPException(400, f"Payment is not pending (current status: {payment.payment_status})")
        
        # Mark payment as completed
        payment.payment_status = 'completed'
        payment.payment_method = payment_data.get('payment_method', payment.payment_method)
        if payment_data.get('transaction_id'):
            payment.transaction = payment_data['transaction_id']
        payment.updated_at = datetime.utcnow()
        
        await db.commit()
        return True
        
    except Exception as e:
        await db.rollback()
        if isinstance(e, HTTPException):
            raise
        raise HTTPException(500, f"Payment collection failed: {str(e)}")

async def get_orders_with_pending_payments(db: AsyncSession, user_id: str, user_role: str, limit: int = 50, mine: bool = False) -> List[Dict]:
    """Get orders with pending payments for staff to collect"""
    
    stmt = (
        select(Orders)
        .join(Payment, Orders.order_id == Payment.order_id)
        .where(Payment.payment_status == 'pending')
        .options(
            joinedload(Orders.order_for_user),
            joinedload(Orders.session).joinedload(TableSession.table),
            selectinload(Orders.Payment)
        )
        .order_by(desc(Orders.created_at))
        .limit(limit)
    )
    
    # Filter by waiter if needed
    if user_role == 'waiter' and mine:
        stmt = stmt.where(Orders.placed_by_user_id == user_id)
    
    result = await db.execute(stmt)
    orders = result.scalars().all()
    
    resp = []
    for o in orders:
        payment = o.Payment
        resp.append({
            'order_id': o.order_id,
            'order_type': o.order_type,
            'order_status': o.order_status,
            'created_at': o.created_at,
            'customer_name': o.order_for_user.name if o.order_for_user else o.guest_name,
            'table_number': o.session.table.table_no if o.session and o.session.table else None,
            'total_amount': payment.amount,
            'payment_method': payment.payment_method,
            'payment_type': payment.payment_type
        })
    
    return resp
