from datetime import datetime
from decimal import Decimal
from typing import Optional, Union

from pydantic import BaseModel, Field, validator




class MenuItemBase(BaseModel):
    name: str = Field(..., alias="item_name", min_length=1, max_length=255, description="Menu item name")
    description: Optional[str] = Field(None, max_length=255, description="Item description")
    category: Optional[str] = Field(None, max_length=100, description="Food category")
    price: Decimal = Field(..., gt=0, description="Item price (must be positive)")
    image_link: Optional[str] = Field(None, alias="item_image_link", max_length=255, description="Image URL")

    @validator('name')
    def name_must_not_be_empty(cls, v):
        if not v.strip():
            raise ValueError('Name cannot be empty or just whitespace')
        return v.strip()

    @validator('price')
    def price_precision(cls, v):
        if v.as_tuple().exponent < -2:
            raise ValueError('Price cannot have more than 2 decimal places')
        return v

    class Config:
        from_attributes = True
        populate_by_name = True  # Critical: Allows both field name and alias


class MenuItemCreate(MenuItemBase):
    """Model for creating menu items"""
    created_by: Optional[str] = Field(None, min_length=1, description="Employee ID who created this item")


class MenuItemUpdate(BaseModel):
    """Model for updating menu items (all fields optional except updated_by)"""
    name: Optional[str] = Field(None, alias="item_name", min_length=1, max_length=255)
    description: Optional[str] = Field(None, max_length=255)
    category: Optional[str] = Field(None, max_length=100)
    price: Optional[Decimal] = Field(None, gt=0)
    image_link: Optional[str] = Field(None, alias="item_image_link", max_length=255)
    updated_by: Optional[str] = Field(None, min_length=1, description="Employee ID who updated this item")

    @validator('name')
    def name_must_not_be_empty(cls, v):
        if v and not v.strip():
            raise ValueError('Name cannot be empty or just whitespace')
        return v.strip() if v else v

    @validator('price')
    def price_precision(cls, v):
        if v and v.as_tuple().exponent < -2:
            raise ValueError('Price cannot have more than 2 decimal places')
        return v

    class Config:
        from_attributes = True
        populate_by_name = True


# ─────────────────────────── CUSTOMER VIEW (Limited Info) ──────────────────────

class CustomerMenuItemResponse(MenuItemBase):
    """Customer view - no employee/timestamp info"""
    item_id: int

    class Config:
        from_attributes = True
        populate_by_name = True


class CustomerCategoryGroup(BaseModel):
    """Customer view for grouped categories"""
    category_name: str
    items: list[CustomerMenuItemResponse]


class CustomerMenuItemsListResponse(BaseModel):
    """Customer response for paginated lists"""
    items: list[CustomerMenuItemResponse]
    total: int
    limit: Optional[int]
    offset: int


# ─────────────────────────── ADMIN VIEW (Full Info) ────────────────────────────

class AdminMenuItemResponse(MenuItemBase):
    """Admin view - includes employee info and timestamps"""
    item_id: int
    created_by: str
    updated_by: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
        populate_by_name = True


class AdminCategoryGroup(BaseModel):
    """Admin view for grouped categories"""
    category_name: str
    items: list[AdminMenuItemResponse]


class AdminMenuItemsListResponse(BaseModel):
    """Admin response for paginated lists"""
    items: list[AdminMenuItemResponse]
    total: int
    limit: Optional[int]
    offset: int


# ─────────────────────────── SHARED MODELS ─────────────────────────────────────

class SearchParams(BaseModel):
    query: str = Field(..., min_length=1, description="Search term")
    limit: int = Field(50, ge=1, le=100, description="Maximum results to return")
    offset: int = Field(0, ge=0, description="Number of results to skip")


class PaginationParams(BaseModel):
    limit: Optional[int] = Field(None, ge=1, le=1000, description="Maximum results (None = all)")
    offset: int = Field(0, ge=0, description="Number of results to skip")


class BulkCreateRequest(BaseModel):
    items: list[MenuItemCreate] = Field(..., min_items=1, max_items=50)


class BulkUpdateRequest(BaseModel):
    updates: list[tuple[int, MenuItemUpdate]] = Field(..., min_items=1, max_items=50)


class BulkDeleteRequest(BaseModel):
    item_ids: list[int] = Field(..., min_items=1, max_items=50)


class StandardResponse(BaseModel):
    message: str
    success: bool = True


# ─────────────────────────── DYNAMIC RESPONSE TYPES ────────────────────────────

# Union types for endpoints that return different views based on user role
MenuItemResponseUnion = Union[CustomerMenuItemResponse, AdminMenuItemResponse]
MenuItemsListResponseUnion = Union[CustomerMenuItemsListResponse, AdminMenuItemsListResponse]
CategoryGroupUnion = Union[list[CustomerCategoryGroup], list[AdminCategoryGroup]]
