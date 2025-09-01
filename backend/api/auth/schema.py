from pydantic import BaseModel, EmailStr, Field
from typing import Optional, Literal, List
from datetime import datetime

# Employee password login request
class EmployeeLoginRequest(BaseModel):
    employeeID: str = Field(..., min_length=13, max_length=13, example="emp12345678", description="Employee ID starting with 'emp' followed by 8 digits")
    password: str = Field(..., min_length=6, description="Employee's non-hashed password")

# Google OAuth login (for DEV: use google_sub as id_token)
class GoogleLoginRequest(BaseModel):
    id_token: str

# Customer / Employee login via Google OAuth
class OAuthLoginRequest(BaseModel):
    oauthEmail: EmailStr = Field(..., description="Email address from Google OAuth")
    userName: Optional[str] = 'Unknown'
    oauthProvider: Literal["google"] = Field("google", description="OAuth provider, currently only 'google' is supported")

# JWT token contents - Base class (ADD JTI HERE)
class JwtPayload(BaseModel):
    sub: str = Field(..., description="Unique ID (customer or employee)")
    jti: Optional[str] = Field(None, description="JWT ID for token revocation")  # NEW FIELD

# JWT token contents - Employee(payload)
class JwtPayload_Employee(JwtPayload):
    type: Literal["employee"] = Field("employee", description="Always 'employee'")
    status: Literal["active", "inactive", "terminated", "on_leave"] = Field(
        ..., example="active", description="Allowed values: active, inactive, terminated, on_leave")
    role: str = Field(..., description="Role like 'admin', 'waiter', 'chef', etc.")

# JWT token contents - Customer(payload)
class JwtPayload_Customer(JwtPayload):
    type: Literal["customer"] = Field("customer", description="Always 'customer'")

# Response for successful login (JWT issuance)
class Token(BaseModel):
    access_token: str = Field(..., description="Access Token for JWT")
    refresh_token: str = Field(..., description="Refresh Token for JWT")
    token_type: str = "bearer"

# NEW LOGOUT SCHEMAS
class LogoutRequest(BaseModel):
    access_token: str = Field(..., description="Access token to revoke")
    refresh_token: str = Field(..., description="Refresh token to revoke")

class LogoutResponse(BaseModel):
    message: str = Field(default="Logged out successfully", description="Logout message")
    success: bool = Field(default=True, description="Logout status")

class RefreshTokenRequest(BaseModel):
    refresh_token: str = Field(..., description="Refresh token to exchange for new tokens")

# Login History Schemas (unchanged)
class LoginRecordResponse(BaseModel):
    login_id: int
    login_time: datetime
    ip_address: str
    status: Literal["success", "failed"]
    auth_type: Literal["pass", "oauth"]

    class Config:
        from_attributes = True

class LoginHistoryResponse(BaseModel):
    user_id: str
    user_name: str
    records: List[LoginRecordResponse]
    total_records: int

class LoginAnalyticsResponse(BaseModel):
    last_24_hours: dict


# from pydantic import BaseModel, EmailStr, Field
# from typing import Optional, Literal, List
# from datetime import datetime

# # Employee password login request
# class EmployeeLoginRequest(BaseModel):
#     employeeID: str = Field(..., min_length=13, max_length=13, example="emp12345678", description="Employee ID starting with 'emp' followed by 8 digits")
#     password: str = Field(..., min_length=6, description="Employee's non-hashed password")

# # Google OAuth login (for DEV: use google_sub as id_token)
# class GoogleLoginRequest(BaseModel):
#     id_token: str

# # Customer / Employee login via Google OAuth
# class OAuthLoginRequest(BaseModel):
#     oauthEmail: EmailStr = Field(..., description="Email address from Google OAuth")
#     userName: Optional[str] = 'Unknown'
#     oauthProvider: Literal["google"] = Field("google", description="OAuth provider, currently only 'google' is supported")

# # JWT token contents - Base class (ADD JTI HERE)
# class JwtPayload(BaseModel):
#     sub: str = Field(..., description="Unique ID (customer or employee)")
#     jti: Optional[str] = Field(None, description="JWT ID for token revocation")  # NEW FIELD

# # JWT token contents - Employee(payload)
# class JwtPayload_Employee(JwtPayload):
#     type: Literal["employee"] = Field("employee", description="Always 'employee'")
#     status: Literal["active", "inactive", "terminated", "on_leave"] = Field(
#         ..., example="active", description="Allowed values: active, inactive, terminated, on_leave")
#     role: str = Field(..., description="Role like 'admin', 'waiter', 'chef', etc.")

# # JWT token contents - Customer(payload)
# class JwtPayload_Customer(JwtPayload):
#     type: Literal["customer"] = Field("customer", description="Always 'customer'")

# # Response for successful login (JWT issuance)
# class Token(BaseModel):
#     access_token: str = Field(..., description="Access Token for JWT")
#     refresh_token: str = Field(..., description="Refresh Token for JWT")
#     token_type: str = "bearer"

# # NEW LOGOUT SCHEMAS
# class LogoutRequest(BaseModel):
#     access_token: str = Field(..., description="Access token to revoke")
#     refresh_token: str = Field(..., description="Refresh token to revoke")

# class LogoutResponse(BaseModel):
#     message: str = Field(default="Logged out successfully", description="Logout message")
#     success: bool = Field(default=True, description="Logout status")

# class RefreshTokenRequest(BaseModel):
#     refresh_token: str = Field(..., description="Refresh token to exchange for new tokens")

# # Login History Schemas (unchanged)
# class LoginRecordResponse(BaseModel):
#     login_id: int
#     login_time: datetime
#     ip_address: str
#     status: Literal["success", "failed"]
#     auth_type: Literal["pass", "oauth"]

#     class Config:
#         from_attributes = True

# class LoginHistoryResponse(BaseModel):
#     user_id: str
#     user_name: str
#     records: List[LoginRecordResponse]
#     total_records: int

# class LoginAnalyticsResponse(BaseModel):
#     last_24_hours: dict
