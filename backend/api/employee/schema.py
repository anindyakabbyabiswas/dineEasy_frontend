from pydantic import BaseModel, Field, EmailStr, validator
from typing import Optional, List
from datetime import date, datetime
from enum import Enum

# ── Enums for better type safety ───────────────────────────────────────

class EmployeeType(str, Enum):
    ADMIN = "admin"
    MANAGER = "manager"
    CHEF = "chef"
    WAITER = "waiter"

class EmployeeStatus(str, Enum):
    ACTIVE = "active"
    INACTIVE = "inactive"
    TERMINATED = "terminated"
    ON_LEAVE = "on_leave"

# ── Request Models ─────────────────────────────────────────────────────

class EmployeeBasicUpdateRequest(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    email: Optional[EmailStr] = None
    phone_no: Optional[str] = Field(None, max_length=20, pattern=r'^[\d\-\+\(\)\s]+$')
    address: Optional[str] = Field(None, min_length=1, max_length=255)
    profile_pic_link: Optional[str] = Field(None, max_length=255)

class EmployeeStatusUpdateRequest(BaseModel):
    status: EmployeeStatus

class EmployeeNIDUpdateRequest(BaseModel):
    nid: str = Field(..., min_length=10, max_length=13, pattern=r'^\d+$')

class EmployeeFullUpdateRequest(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    email: Optional[EmailStr] = None
    phone_no: Optional[str] = Field(None, max_length=20, pattern=r'^[\d\-\+\(\)\s]+$')
    nid: Optional[str] = Field(None, min_length=10, max_length=13, pattern=r'^\d+$')
    address: Optional[str] = Field(None, min_length=1, max_length=255)
    status: Optional[EmployeeStatus] = None
    employee_type: Optional[EmployeeType] = None
    profile_pic_link: Optional[str] = Field(None, max_length=255, pattern=r'^https?://')

class CreateEmployeeRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    email: Optional[EmailStr] = None
    phone_no: Optional[str] = Field(None, max_length=20, pattern=r'^[\d\-\+\(\)\s]+$')
    nid: str = Field(..., min_length=10, max_length=13, pattern=r'^\d+$')
    address: str = Field(..., min_length=1, max_length=255)
    dob: date
    employee_type: EmployeeType
    password: Optional[str] = Field(None, min_length=8, max_length=128)

    @validator('dob')
    def validate_age(cls, v):
        today = date.today()
        age = today.year - v.year - ((today.month, today.day) < (v.month, v.day))
        if age < 18:
            raise ValueError('Employee must be at least 18 years old')
        if age > 70:
            raise ValueError('Employee must be under 70 years old')
        return v

    @validator('password')
    def validate_password(cls, v):
        if v is not None:
            if len(v) < 8:
                raise ValueError('Password must be at least 8 characters long')
            if not any(c.isupper() for c in v):
                raise ValueError('Password must contain at least one uppercase letter')
            if not any(c.islower() for c in v):
                raise ValueError('Password must contain at least one lowercase letter')
            if not any(c.isdigit() for c in v):
                raise ValueError('Password must contain at least one digit')
        return v

class ChangePasswordRequest(BaseModel):
    old_password: str = Field(..., min_length=1)
    new_password: str = Field(..., min_length=8, max_length=128)

    @validator('new_password')
    def validate_new_password(cls, v):
        if not any(c.isupper() for c in v):
            raise ValueError('Password must contain at least one uppercase letter')
        if not any(c.islower() for c in v):
            raise ValueError('Password must contain at least one lowercase letter')
        if not any(c.isdigit() for c in v):
            raise ValueError('Password must contain at least one digit')
        return v

class AddOAuthRequest(BaseModel):
    provider: str = Field(..., min_length=1, max_length=50)
    oauth_email: EmailStr

class EmployeeSearchRequest(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    employee_type: Optional[EmployeeType] = None
    status: Optional[EmployeeStatus] = None
    hired_by: Optional[str] = Field(None, min_length=13, max_length=13)

class PaginationRequest(BaseModel):
    page: int = Field(1, ge=1, description="Page number")
    size: int = Field(10, ge=1, le=100, description="Items per page")

class AddOAuthRequest(BaseModel):
    id_token: str = Field(..., min_length=1, description="Google ID token for verification")
    provider: str = Field(default="google", description="OAuth provider (currently only Google supported)")
# ── Response Models ────────────────────────────────────────────────────

class EmployeeInfoMinimalResponse(BaseModel):
    user_id: str
    name: str
    employee_type: Optional[EmployeeType]
    status: EmployeeStatus
    profile_pic_link: Optional[str]

    class Config:
        from_attributes = True
        use_enum_values = True

class EmployeeInfoResponse(EmployeeInfoMinimalResponse):
    email: Optional[str]
    phone_no: Optional[str]
    nid: str
    address: str
    hire_date: datetime
    dob: date
    hired_by: Optional[str]

    class Config:
        from_attributes = True
        use_enum_values = True

class EmployeeListResponse(BaseModel):
    user_id: str
    name: str
    employee_type: Optional[EmployeeType]
    status: EmployeeStatus
    hire_date: datetime
    hired_by: Optional[str]

    class Config:
        from_attributes = True
        use_enum_values = True

class EmployeeBasicInfoResponse(BaseModel):
    user_id: str
    name: str
    employee_type: Optional[EmployeeType]
    status: EmployeeStatus

    class Config:
        from_attributes = True
        use_enum_values = True

class CreateEmployeeResponse(BaseModel):
    message: str
    user_id: str
    employee_type: str

class EmployeeStatsResponse(BaseModel):
    total_employees: int
    active_employees: int
    admins: int
    managers: int
    chefs: int
    waiters: int
    on_leave: int
    terminated: int

class PaginatedEmployeeResponse(BaseModel):
    items: List[EmployeeListResponse]
    total: int
    page: int
    size: int
    pages: int
    has_next: bool
    has_prev: bool

class MessageResponse(BaseModel):
    message: str
    timestamp: Optional[datetime] = None

class ErrorResponse(BaseModel):
    detail: str
    error_code: Optional[str] = None
    field: Optional[str] = None

class ValidationErrorResponse(BaseModel):
    detail: List[dict]
    error_type: str = "validation_error"
