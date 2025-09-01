from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional

from core.security import admin_or_manager, service_staff, any_authenticated_user
from api.auth.schema import JwtPayload_Employee
from core.database import get_session

from crud.table import (
    create_table, get_table_by_id, get_all_tables, update_table, delete_table,
    start_table_session, end_table_session, get_active_sessions, get_session_details,
    get_available_tables, reserve_table, unreserve_table, get_table_statistics
)

from api.table.schema import (
    TableCreateRequest, TableUpdateRequest, SessionStartRequest, SessionEndRequest,
    TableReservationRequest, AvailabilityRequest, TableResponse, TableListItem,
    SessionResponse, ActiveSessionItem, SessionDetailsResponse, AvailableTableItem,
    TableStatsResponse, MessageResponse, TableDashboardResponse
)

router = APIRouter(prefix="/tables", tags=["Tables & Sessions"])
@router.get("/available", response_model=List[AvailableTableItem], summary="Get available tables", operation_id="get_available_tables_query")
async def get_available_tables_query_endpoint(
    seats_needed: Optional[int] = Query(1, ge=1, description="Minimum seats required"),
    current_user = Depends(any_authenticated_user),
    db: AsyncSession = Depends(get_session)
):
    """Get all available tables using query parameters (any authenticated user)"""
    tables = await get_available_tables(db, seats_needed)
    return [AvailableTableItem(**table) for table in tables]
# ============ TABLE MANAGEMENT ============

@router.post("/", response_model=TableResponse, summary="Create new table", operation_id="create_table")
async def create_table_endpoint(
    table_data: TableCreateRequest,
    current_user: JwtPayload_Employee = Depends(admin_or_manager),
    db: AsyncSession = Depends(get_session)
):
    """Create a new restaurant table (admin/manager only)"""
    table = await create_table(db, table_data.model_dump(), current_user.sub)
    table_details = await get_table_by_id(db, table.table_id)
    return TableResponse(**table_details)

@router.get("/", response_model=List[TableListItem], summary="Get all tables", operation_id="list_all_tables")
async def list_all_tables_endpoint(
    status: Optional[str] = Query(None, description="Filter by table status"),
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user = Depends(any_authenticated_user),
    db: AsyncSession = Depends(get_session)
):
    """Get all tables with optional status filtering (any authenticated user)"""
    tables = await get_all_tables(db, status, limit, offset)
    return [TableListItem(**table) for table in tables]

@router.get("/{table_id}", response_model=TableResponse, summary="Get table details", operation_id="get_table_by_id")
async def get_single_table_endpoint(
    table_id: int,
    current_user = Depends(any_authenticated_user),
    db: AsyncSession = Depends(get_session)
):
    """Get detailed information about a specific table (any authenticated user)"""
    table_details = await get_table_by_id(db, table_id)
    if not table_details:
        raise HTTPException(status_code=404, detail="Table not found")
    return TableResponse(**table_details)

@router.patch("/{table_id}", response_model=TableResponse, summary="Update table", operation_id="update_table")
async def update_table_endpoint(
    table_id: int,
    update_data: TableUpdateRequest,
    current_user: JwtPayload_Employee = Depends(admin_or_manager),
    db: AsyncSession = Depends(get_session)
):
    """Update table information (admin/manager only)"""
    updated_table = await update_table(db, table_id, update_data.model_dump(exclude_unset=True))
    table_details = await get_table_by_id(db, table_id)
    return TableResponse(**table_details)

@router.delete("/{table_id}", response_model=MessageResponse, summary="Delete table", operation_id="delete_table")
async def delete_table_endpoint(
    table_id: int,
    current_user: JwtPayload_Employee = Depends(admin_or_manager),
    db: AsyncSession = Depends(get_session)
):
    """Delete a table (admin/manager only, only if no active sessions)"""
    await delete_table(db, table_id)
    return MessageResponse(
        message=f"Table #{table_id} deleted successfully",
        table_id=table_id
    )

# ============ TABLE SESSION MANAGEMENT ============

@router.post("/sessions/start", response_model=SessionResponse, summary="Start table session", operation_id="start_table_session")
async def start_session_endpoint(
    session_data: SessionStartRequest,
    current_user: JwtPayload_Employee = Depends(service_staff),
    db: AsyncSession = Depends(get_session)
):
    """Start a new table session"""
    session = await start_table_session(db, session_data.table_id, current_user.sub)
    return SessionResponse(
        session_id=session.session_id,
        table_id=session.table_id,
        start_time=session.start_time,
        end_time=session.end_time,
        is_active=session.end_time is None
    )

@router.post("/sessions/end", response_model=MessageResponse, summary="End table session", operation_id="end_table_session")
async def end_session_endpoint(
    session_data: SessionEndRequest,
    current_user: JwtPayload_Employee = Depends(service_staff),
    db: AsyncSession = Depends(get_session)
):
    """End an active table session"""
    a = await end_table_session(db, session_data.session_id, current_user.sub)
    return MessageResponse(
        message=f"Session #{session_data.session_id} ended successfully",
        table_id = a.table_id if a else None,
        session_id=session_data.session_id,
        
    )

@router.get("/sessions/active", response_model=List[ActiveSessionItem], summary="Get active sessions", operation_id="list_active_sessions")
async def list_active_sessions_endpoint(
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user = Depends(any_authenticated_user),
    db: AsyncSession = Depends(get_session)
):
    """Get all currently active table sessions (any authenticated user)"""
    sessions = await get_active_sessions(db, limit, offset)
    return [ActiveSessionItem(**session) for session in sessions]

@router.get("/sessions/{session_id}", response_model=SessionDetailsResponse, summary="Get session details", operation_id="get_session_details")
async def get_single_session_endpoint(
    session_id: int,
    current_user = Depends(any_authenticated_user),
    db: AsyncSession = Depends(get_session)
):
    """Get detailed information about a specific session (any authenticated user)"""
    session_details = await get_session_details(db, session_id)
    if not session_details:
        raise HTTPException(status_code=404, detail="Session not found")
    return SessionDetailsResponse(**session_details)

# ============ TABLE AVAILABILITY ============



@router.post("/available", response_model=List[AvailableTableItem], summary="Search available tables", operation_id="search_available_tables")
async def search_available_tables_endpoint(
    availability_request: AvailabilityRequest,
    current_user = Depends(any_authenticated_user),
    db: AsyncSession = Depends(get_session)
):
    """Search available tables using request body (any authenticated user)"""
    tables = await get_available_tables(db, availability_request.seats_needed)
    return [AvailableTableItem(**table) for table in tables]

# ============ TABLE RESERVATIONS ============

@router.post("/{table_id}/reserve", response_model=MessageResponse, summary="Reserve table (path param)", operation_id="reserve_table_by_id")
async def reserve_table_path_endpoint(
    table_id: int,
    current_user: JwtPayload_Employee = Depends(service_staff),
    db: AsyncSession = Depends(get_session)
):
    """Reserve a table using path parameter"""
    await reserve_table(db, table_id, current_user.sub)
    return MessageResponse(
        message=f"Table #{table_id} reserved successfully",
        table_id=table_id
    )

@router.post("/reserve", response_model=MessageResponse, summary="Reserve table (request body)", operation_id="reserve_table_by_request")
async def reserve_table_body_endpoint(
    reservation_request: TableReservationRequest,
    current_user: JwtPayload_Employee = Depends(service_staff),
    db: AsyncSession = Depends(get_session)
):
    """Reserve a table using request body"""
    await reserve_table(db, reservation_request.table_id, current_user.sub)
    return MessageResponse(
        message=f"Table #{reservation_request.table_id} reserved successfully",
        table_id=reservation_request.table_id
    )

@router.post("/{table_id}/unreserve", response_model=MessageResponse, summary="Unreserve table (path param)", operation_id="unreserve_table_by_id")
async def unreserve_table_path_endpoint(
    table_id: int,
    current_user: JwtPayload_Employee = Depends(service_staff),
    db: AsyncSession = Depends(get_session)
):
    """Unreserve a table using path parameter"""
    await unreserve_table(db, table_id, current_user.sub)
    return MessageResponse(
        message=f"Table #{table_id} unreserved successfully",
        table_id=table_id
    )

@router.post("/unreserve", response_model=MessageResponse, summary="Unreserve table (request body)", operation_id="unreserve_table_by_request")
async def unreserve_table_body_endpoint(
    reservation_request: TableReservationRequest,
    current_user: JwtPayload_Employee = Depends(service_staff),
    db: AsyncSession = Depends(get_session)
):
    """Unreserve a table using request body"""
    await unreserve_table(db, reservation_request.table_id, current_user.sub)
    return MessageResponse(
        message=f"Table #{reservation_request.table_id} unreserved successfully",
        table_id=reservation_request.table_id
    )

# ============ STATISTICS AND DASHBOARD ============

@router.get("/stats/overview", response_model=TableStatsResponse, summary="Get table statistics (service_staff)", operation_id="get_table_stats")
async def get_table_statistics_endpoint(
    current_user = Depends(any_authenticated_user),
    db: AsyncSession = Depends(get_session)
):
    """Get overall table and session statistics (any authenticated user)"""
    stats = await get_table_statistics(db)
    return TableStatsResponse(**stats)

@router.get("/dashboard", response_model=TableDashboardResponse, summary="Get table dashboard data (service_staff)", operation_id="get_table_dashboard")
async def get_table_dashboard_endpoint(
    current_user: JwtPayload_Employee = Depends(service_staff),
    db: AsyncSession = Depends(get_session)
):
    """Get comprehensive table management dashboard data"""
    stats = await get_table_statistics(db)
    active_sessions = await get_active_sessions(db, limit=10)
    available_tables = await get_available_tables(db)
    
    return TableDashboardResponse(
        table_stats=TableStatsResponse(**stats),
        active_sessions=[ActiveSessionItem(**session) for session in active_sessions],
        available_tables=[AvailableTableItem(**table) for table in available_tables[:10]],
        recent_completions=stats['completed_sessions_today']
    )

# ============ UTILITY ENDPOINTS ============

@router.post("/bulk-status-update", response_model=MessageResponse, summary="Bulk update table status", operation_id="bulk_update_table_status")
async def bulk_status_update_endpoint(
    table_ids: List[int],
    new_status: str,
    current_user: JwtPayload_Employee = Depends(admin_or_manager),
    db: AsyncSession = Depends(get_session)
):
    """Update status for multiple tables (admin/manager only)"""
    updated_count = 0
    for table_id in table_ids:
        try:
            await update_table(db, table_id, {"status": new_status})
            updated_count += 1
        except:
            continue
    
    return MessageResponse(
        message=f"Updated status for {updated_count} out of {len(table_ids)} tables"
    )
