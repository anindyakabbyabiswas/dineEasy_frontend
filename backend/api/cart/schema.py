from pydantic import BaseModel, Field
from typing import List, Optional
from decimal import Decimal

class CartItemRequest(BaseModel):
    menu_item_id: int = Field(..., gt=0)
    quantity: int = Field(..., gt=0, le=99)

class AddToCartRequest(BaseModel):
    items: List[CartItemRequest] = Field(..., min_items=1, max_items=50)

class CartItemResponse(BaseModel):
    menu_item_id: int
    menu_item_name: str
    quantity: int
    unit_price: Decimal
    total_price: Decimal

class CartResponse(BaseModel):
    items: List[CartItemResponse]
    total_items: int
    total_amount: Decimal
    
class UpdateCartItemRequest(BaseModel):
    quantity: int = Field(..., gt=0, le=99)

class MessageResponse(BaseModel):
    message: str
    cart_total: Optional[Decimal] = None
