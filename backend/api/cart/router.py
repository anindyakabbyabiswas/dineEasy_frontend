from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from core.security import customers_only
from api.auth.schema import JwtPayload_Customer
from core.database import get_session
from crud.cart import *
from api.cart.schema import *

router = APIRouter(prefix="/cart", tags=["Cart"])

@router.post("/items", response_model=MessageResponse, summary="Add items to cart")
async def add_to_cart(
    items_data: AddToCartRequest,
    current_user: JwtPayload_Customer = Depends(customers_only),
    db: AsyncSession = Depends(get_session)
):
    """Add items to customer cart"""
    await add_items_to_cart(db, current_user.sub, [item.dict() for item in items_data.items])
    
    # Get updated cart total
    cart_info = await get_cart_items(db, current_user.sub)
    
    return MessageResponse(
        message=f"Added {len(items_data.items)} items to cart",
        cart_total=cart_info['total_amount']
    )

@router.get("/", response_model=CartResponse, summary="Get cart contents")
async def get_cart(
    current_user: JwtPayload_Customer = Depends(customers_only),
    db: AsyncSession = Depends(get_session)
):
    """Get current cart contents"""
    cart_data = await get_cart_items(db, current_user.sub)
    return CartResponse(**cart_data)

@router.put("/items/{menu_item_id}", response_model=MessageResponse, summary="Update cart item quantity")
async def update_cart_item_quantity(
    menu_item_id: int,
    update_data: UpdateCartItemRequest,
    current_user: JwtPayload_Customer = Depends(customers_only),
    db: AsyncSession = Depends(get_session)
):
    """Update quantity of item in cart"""
    await update_cart_item(db, current_user.sub, menu_item_id, update_data.quantity)
    
    return MessageResponse(
        message=f"Updated item quantity to {update_data.quantity}"
    )

@router.delete("/items/{menu_item_id}", response_model=MessageResponse, summary="Remove item from cart")
async def remove_from_cart(
    menu_item_id: int,
    current_user: JwtPayload_Customer = Depends(customers_only),
    db: AsyncSession = Depends(get_session)
):
    """Remove specific item from cart"""
    await remove_cart_item(db, current_user.sub, menu_item_id)
    
    return MessageResponse(message="Item removed from cart")

@router.delete("/clear", response_model=MessageResponse, summary="Clear entire cart")
async def clear_cart_endpoint(
    current_user: JwtPayload_Customer = Depends(customers_only),
    db: AsyncSession = Depends(get_session)
):
    """Clear all items from cart"""
    await clear_cart(db, current_user.sub)
    
    return MessageResponse(message="Cart cleared successfully")
