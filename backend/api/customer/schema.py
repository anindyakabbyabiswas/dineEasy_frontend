# Create new file: api/customer/schema.py

from pydantic import BaseModel, EmailStr, Field, validator
from typing import Optional, Literal
from datetime import datetime

# Response Models
class CustomerInfoResponse(BaseModel):
    user_id: str
    name: str
    email: Optional[str]
    phone_no: Optional[str]
    created_at: datetime

# Request Models
class CustomerUpdateRequest(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    email: Optional[EmailStr] = None
    phone_no: Optional[str] = Field(None, min_length=10, max_length=15)
    
    @validator('name')
    def validate_name(cls, v):
        if v is not None and not v.strip():
            raise ValueError('Name cannot be empty')
        return v.strip() if v else v

class OAuthUpdateRequest(BaseModel):
    provider: Literal["google"] = "google"
    oauth_email: EmailStr = Field(..., description="New OAuth email address")
    
    @validator('oauth_email')
    def validate_oauth_email(cls, v):
        if not v or not v.strip():
            raise ValueError('OAuth email cannot be empty')
        return v.strip()

class OAuthUpdateResponse(BaseModel):
    success: bool
    message: str
    provider: Optional[str] = None
    oauth_email: Optional[str] = None
    

class CustomerProfileUpdateResponse(BaseModel):
    success: bool
    message: str
    data: Optional[dict] = None