from pydantic import BaseModel, Field, validator
from typing import List, Optional, Dict, Any
from enum import Enum
from datetime import datetime
from decimal import Decimal

class TableStatus(str, Enum):
    AVAILABLE = "available"
    OCCUPIED = "occupied"
    RESERVED = "reserved"
    MAINTENANCE = "maintenance"

# Request Schemas
class TableCreateRequest(BaseModel):
    table_no: str = Field(..., min_length=1, max_length=20, description="Unique table number")
    seats: int = Field(..., ge=1, le=20, description="Number of seats")
    status: Optional[TableStatus] = Field(TableStatus.AVAILABLE, description="Initial table status")

class TableUpdateRequest(BaseModel):
    table_no: Optional[str] = Field(None, min_length=1, max_length=20)
    seats: Optional[int] = Field(None, ge=1, le=20)
    status: Optional[TableStatus] = None

class SessionStartRequest(BaseModel):
    table_id: int = Field(..., description="ID of the table to start session for")

class SessionEndRequest(BaseModel):
    session_id: int = Field(..., description="ID of the session to end")

class TableReservationRequest(BaseModel):
    table_id: int = Field(..., description="ID of the table to reserve")

class AvailabilityRequest(BaseModel):
    seats_needed: Optional[int] = Field(1, ge=1, description="Minimum seats required")

# Response Schemas
class TableSessionInfo(BaseModel):
    session_id: int
    start_time: datetime
    active_orders_count: int

class TableResponse(BaseModel):
    table_id: int
    table_no: str
    seats: int
    status: TableStatus
    active_session: Optional[TableSessionInfo] = None
    total_sessions: int

class TableListItem(BaseModel):
    table_id: int
    table_no: str
    seats: int
    status: TableStatus
    is_occupied: bool
    current_session_id: Optional[int] = None
    session_start_time: Optional[datetime] = None

class SessionResponse(BaseModel):
    session_id: int
    table_id: int
    start_time: datetime
    end_time: Optional[datetime] = None
    is_active: bool

class ActiveSessionItem(BaseModel):
    session_id: int
    table_id: int
    table_no: Optional[str]
    start_time: datetime
    duration_minutes: int
    active_orders_count: int
    total_orders_count: int

class SessionOrderInfo(BaseModel):
    order_id: int
    order_status: str
    customer_name: str
    created_at: datetime
    amount: Decimal

class SessionDetailsResponse(BaseModel):
    session_id: int
    table_id: int
    table_no: Optional[str]
    table_seats: Optional[int]
    start_time: datetime
    end_time: Optional[datetime]
    duration_minutes: int
    is_active: bool
    total_orders: int
    active_orders: int
    total_revenue: Decimal
    orders: List[SessionOrderInfo]

class AvailableTableItem(BaseModel):
    table_id: int
    table_no: str
    seats: int
    status: TableStatus

class TableStatsResponse(BaseModel):
    total_tables: int
    available_tables: int
    occupied_tables: int
    reserved_tables: int
    maintenance_tables: int
    active_sessions: int
    completed_sessions_today: int

class MessageResponse(BaseModel):
    message: str
    table_id: Optional[int] = None
    session_id: Optional[int] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)

# Dashboard Response Schema
class TableDashboardResponse(BaseModel):
    table_stats: TableStatsResponse
    active_sessions: List[ActiveSessionItem]
    available_tables: List[AvailableTableItem]
    recent_completions: int
