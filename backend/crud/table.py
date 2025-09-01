from sqlalchemy import select, update, delete, func, and_, or_, desc, asc
from sqlalchemy.orm import selectinload, joinedload
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException
from models.models import RestaurantTable, TableSession, Orders, Employee, User
from datetime import datetime
from typing import List, Dict, Optional, Any
from decimal import Decimal

# ============ TABLE MANAGEMENT ============

async def create_table(db: AsyncSession, table_data: dict, creator_id: str) -> RestaurantTable:
    """Create a new restaurant table"""
    try:
        # Check if table number already exists
        existing_table = await db.execute(
            select(RestaurantTable).where(RestaurantTable.table_no == table_data['table_no'])
        )
        if existing_table.scalar_one_or_none():
            raise HTTPException(400, f"Table number {table_data['table_no']} already exists")
        
        table = RestaurantTable(
            table_no=table_data['table_no'],
            seats=table_data['seats'],
            status=table_data.get('status', 'available')
        )
        
        db.add(table)
        await db.commit()
        await db.refresh(table)
        return table
        
    except Exception as e:
        await db.rollback()
        if isinstance(e, HTTPException):
            raise
        raise HTTPException(500, f"Table creation failed: {str(e)}")

async def get_table_by_id(db: AsyncSession, table_id: int) -> Optional[Dict]:
    """Get table details by ID"""
    stmt = (
        select(RestaurantTable)
        .where(RestaurantTable.table_id == table_id)
        .options(selectinload(RestaurantTable.Table_Session))
    )
    
    result = await db.execute(stmt)
    table = result.scalar_one_or_none()
    
    if not table:
        return None
    
    # Get current active session
    active_session = None
    current_session_stmt = (
        select(TableSession)
        .where(
            TableSession.table_id == table_id,
            TableSession.end_time.is_(None)
        )
        .options(selectinload(TableSession.Orders))
    )
    
    session_result = await db.execute(current_session_stmt)
    current_session = session_result.scalar_one_or_none()
    
    if current_session:
        active_session = {
            'session_id': current_session.session_id,
            'start_time': current_session.start_time,
            'active_orders_count': len([o for o in current_session.Orders if o.order_status in ('pending', 'confirmed', 'preparing', 'served')])
        }
    
    return {
        'table_id': table.table_id,
        'table_no': table.table_no,
        'seats': table.seats,
        'status': table.status,
        'active_session': active_session,
        'total_sessions': len(table.Table_Session)
    }

async def get_all_tables(
    db: AsyncSession, 
    status_filter: Optional[str] = None,
    limit: int = 50,
    offset: int = 0
) -> List[Dict]:
    """Get all tables with optional filtering"""
    stmt = (
        select(RestaurantTable)
        .options(selectinload(RestaurantTable.Table_Session))
        .order_by(RestaurantTable.table_no)
        .limit(limit)
        .offset(offset)
    )
    
    if status_filter:
        stmt = stmt.where(RestaurantTable.status == status_filter)
    
    result = await db.execute(stmt)
    tables = result.scalars().all()
    
    tables_data = []
    for table in tables:
        # Get active session info
        active_session_stmt = (
            select(TableSession)
            .where(
                TableSession.table_id == table.table_id,
                TableSession.end_time.is_(None)
            )
        )
        
        session_result = await db.execute(active_session_stmt)
        active_session = session_result.scalar_one_or_none()
        
        tables_data.append({
            'table_id': table.table_id,
            'table_no': table.table_no,
            'seats': table.seats,
            'status': table.status,
            'is_occupied': active_session is not None,
            'current_session_id': active_session.session_id if active_session else None,
            'session_start_time': active_session.start_time if active_session else None
        })
    
    return tables_data

async def update_table(db: AsyncSession, table_id: int, update_data: dict) -> Optional[RestaurantTable]:
    """Update table information"""
    try:
        table = await db.get(RestaurantTable, table_id)
        if not table:
            raise HTTPException(404, "Table not found")
        
        # Check if table number is being changed and if it conflicts
        if 'table_no' in update_data and update_data['table_no'] != table.table_no:
            existing = await db.execute(
                select(RestaurantTable).where(RestaurantTable.table_no == update_data['table_no'])
            )
            if existing.scalar_one_or_none():
                raise HTTPException(400, f"Table number {update_data['table_no']} already exists")
        
        # Update fields
        for field, value in update_data.items():
            if hasattr(table, field):
                setattr(table, field, value)
        
        await db.commit()
        await db.refresh(table)
        return table
        
    except Exception as e:
        await db.rollback()
        if isinstance(e, HTTPException):
            raise
        raise HTTPException(500, f"Table update failed: {str(e)}")

async def delete_table(db: AsyncSession, table_id: int) -> bool:
    """Delete a table (only if no active sessions)"""
    try:
        table = await db.get(RestaurantTable, table_id)
        if not table:
            raise HTTPException(404, "Table not found")
        
        # Check for active sessions
        active_session_stmt = (
            select(TableSession)
            .where(
                TableSession.table_id == table_id,
                TableSession.end_time.is_(None)
            )
        )
        
        result = await db.execute(active_session_stmt)
        active_session = result.scalar_one_or_none()
        
        if active_session:
            raise HTTPException(400, "Cannot delete table with active session")
        
        await db.delete(table)
        await db.commit()
        return True
        
    except Exception as e:
        await db.rollback()
        if isinstance(e, HTTPException):
            raise
        raise HTTPException(500, f"Table deletion failed: {str(e)}")

# ============ TABLE SESSION MANAGEMENT ============

async def start_table_session(db: AsyncSession, table_id: int, staff_id: str) -> TableSession:
    """Start a new table session"""
    try:
        table = await db.get(RestaurantTable, table_id)
        if not table:
            raise HTTPException(404, "Table not found")
        
        if table.status != 'available':
            raise HTTPException(400, f"Table is not available (status: {table.status})")
        
        # Check for existing active session
        existing_session_stmt = (
            select(TableSession)
            .where(
                TableSession.table_id == table_id,
                TableSession.end_time.is_(None)
            )
        )
        
        result = await db.execute(existing_session_stmt)
        existing_session = result.scalar_one_or_none()
        
        if existing_session:
            raise HTTPException(400, "Table already has an active session")
        
        # Create new session
        session = TableSession(
            table_id=table_id,
            start_time=datetime.utcnow()
        )
        
        # Update table status
        table.status = 'occupied'
        
        db.add(session)
        await db.commit()
        await db.refresh(session)
        
        return session
        
    except Exception as e:
        await db.rollback()
        if isinstance(e, HTTPException):
            raise
        raise HTTPException(500, f"Session start failed: {str(e)}")

async def end_table_session(db: AsyncSession, session_id: int, staff_id: str) -> bool:
    """End a table session"""
    try:
        session = await db.get(TableSession, session_id)
        if not session:
            raise HTTPException(404, "Session not found")
        
        if session.end_time:
            raise HTTPException(400, "Session already ended")
        
        # Check for pending orders
        pending_orders_stmt = (
            select(func.count(Orders.order_id))
            .where(
                Orders.session_id == session_id,
                Orders.order_status.in_(('pending', 'confirmed', 'preparing', 'served'))
            )
        )
        
        result = await db.execute(pending_orders_stmt)
        pending_count = result.scalar()
        
        if pending_count > 0:
            raise HTTPException(400, f"Cannot end session with {pending_count} pending orders")
        
        # End session
        session.end_time = datetime.utcnow()
        
        # Update table status
        table = await db.get(RestaurantTable, session.table_id)
        if table:
            table.status = 'available'
        
        await db.commit()
        return session
        
    except Exception as e:
        await db.rollback()
        if isinstance(e, HTTPException):
            raise
        raise HTTPException(500, f"Session end failed: {str(e)}")

async def get_active_sessions(db: AsyncSession, limit: int = 50, offset: int = 0) -> List[Dict]:
    """Get all active table sessions"""
    stmt = (
        select(TableSession)
        .where(TableSession.end_time.is_(None))
        .options(
            joinedload(TableSession.table),
            selectinload(TableSession.Orders)
        )
        .order_by(desc(TableSession.start_time))
        .limit(limit)
        .offset(offset)
    )
    
    result = await db.execute(stmt)
    sessions = result.scalars().all()
    
    session_data = []
    for session in sessions:
        active_orders = [o for o in session.Orders if o.order_status in ('pending', 'confirmed', 'preparing', 'served')]
        
        session_data.append({
            'session_id': session.session_id,
            'table_id': session.table_id,
            'table_no': session.table.table_no if session.table else None,
            'start_time': session.start_time,
            'duration_minutes': int((datetime.utcnow() - session.start_time).total_seconds() / 60),
            'active_orders_count': len(active_orders),
            'total_orders_count': len(session.Orders)
        })
    
    return session_data

async def get_session_details(db: AsyncSession, session_id: int) -> Optional[Dict]:
    """Get detailed session information"""
    stmt = (
        select(TableSession)
        .where(TableSession.session_id == session_id)
        .options(
            joinedload(TableSession.table),
            selectinload(TableSession.Orders).selectinload(Orders.order_for_user),
            selectinload(TableSession.Orders).selectinload(Orders.Payment)
        )
    )
    
    result = await db.execute(stmt)
    session = result.scalar_one_or_none()
    
    if not session:
        return None
    
    # Calculate session statistics
    orders = session.Orders
    total_revenue = sum(o.Payment.amount if o.Payment else 0 for o in orders)
    active_orders = [o for o in orders if o.order_status in ('pending', 'confirmed', 'preparing', 'served')]
    
    return {
        'session_id': session.session_id,
        'table_id': session.table_id,
        'table_no': session.table.table_no if session.table else None,
        'table_seats': session.table.seats if session.table else None,
        'start_time': session.start_time,
        'end_time': session.end_time,
        'duration_minutes': int((
            (session.end_time or datetime.utcnow()) - session.start_time
        ).total_seconds() / 60),
        'is_active': session.end_time is None,
        'total_orders': len(orders),
        'active_orders': len(active_orders),
        'total_revenue': total_revenue,
        'orders': [{
            'order_id': o.order_id,
            'order_status': o.order_status,
            'customer_name': o.order_for_user.name if o.order_for_user else 'Guest',
            'created_at': o.created_at,
            'amount': o.Payment.amount if o.Payment else 0
        } for o in orders]
    }

# ============ TABLE AVAILABILITY ============

async def get_available_tables(db: AsyncSession, seats_needed: Optional[int] = None) -> List[Dict]:
    """Get available tables, optionally filtered by seat count"""
    stmt = select(RestaurantTable).where(RestaurantTable.status == 'available')
    
    if seats_needed:
        stmt = stmt.where(RestaurantTable.seats >= seats_needed)
    
    stmt = stmt.order_by(RestaurantTable.seats, RestaurantTable.table_no)
    
    result = await db.execute(stmt)
    tables = result.scalars().all()
    
    return [{
        'table_id': table.table_id,
        'table_no': table.table_no,
        'seats': table.seats,
        'status': table.status
    } for table in tables]

async def reserve_table(db: AsyncSession, table_id: int, staff_id: str) -> bool:
    """Reserve a table"""
    try:
        table = await db.get(RestaurantTable, table_id)
        if not table:
            raise HTTPException(404, "Table not found")
        
        if table.status != 'available':
            raise HTTPException(400, f"Table is not available (status: {table.status})")
        
        table.status = 'reserved'
        await db.commit()
        return True
        
    except Exception as e:
        await db.rollback()
        if isinstance(e, HTTPException):
            raise
        raise HTTPException(500, f"Table reservation failed: {str(e)}")

async def unreserve_table(db: AsyncSession, table_id: int, staff_id: str) -> bool:
    """Unreserve a table"""
    try:
        table = await db.get(RestaurantTable, table_id)
        if not table:
            raise HTTPException(404, "Table not found")
        
        if table.status != 'reserved':
            raise HTTPException(400, f"Table is not reserved (status: {table.status})")
        
        table.status = 'available'
        await db.commit()
        return True
        
    except Exception as e:
        await db.rollback()
        if isinstance(e, HTTPException):
            raise
        raise HTTPException(500, f"Table unreservation failed: {str(e)}")

# ============ STATISTICS AND REPORTING ============

async def get_table_statistics(db: AsyncSession) -> Dict:
    """Get overall table statistics"""
    # Table status counts
    status_counts_stmt = (
        select(RestaurantTable.status, func.count(RestaurantTable.table_id).label('count'))
        .group_by(RestaurantTable.status)
    )
    
    status_result = await db.execute(status_counts_stmt)
    status_counts = {row.status: row.count for row in status_result.fetchall()}
    
    # Active sessions count
    active_sessions_stmt = select(func.count(TableSession.session_id)).where(TableSession.end_time.is_(None))
    active_sessions_result = await db.execute(active_sessions_stmt)
    active_sessions_count = active_sessions_result.scalar()
    
    # Today's completed sessions
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    today_sessions_stmt = (
        select(func.count(TableSession.session_id))
        .where(
            TableSession.end_time >= today_start,
            TableSession.end_time.is_not(None)
        )
    )
    
    today_sessions_result = await db.execute(today_sessions_stmt)
    today_sessions_count = today_sessions_result.scalar()
    
    return {
        'total_tables': sum(status_counts.values()),
        'available_tables': status_counts.get('available', 0),
        'occupied_tables': status_counts.get('occupied', 0),
        'reserved_tables': status_counts.get('reserved', 0),
        'maintenance_tables': status_counts.get('maintenance', 0),
        'active_sessions': active_sessions_count,
        'completed_sessions_today': today_sessions_count
    }
