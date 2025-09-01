from sqlalchemy import select, insert, update, delete, func
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException, status
from models.models import CartItems, MenuItems
from typing import List, Dict
from decimal import Decimal

async def add_items_to_cart(db: AsyncSession, user_id: str, items: List[Dict]) -> bool:
    """Add multiple items to cart"""
    try:
        for item_data in items:
            menu_item_id = item_data['menu_item_id']
            quantity = item_data['quantity']
            
            # Verify menu item exists
            menu_item = await db.get(MenuItems, menu_item_id)
            if not menu_item:
                raise HTTPException(status_code=404, detail=f"Menu item {menu_item_id} not found")
            
            # Check if item already in cart
            existing_stmt = select(CartItems).where(
                CartItems.customer_user_id == user_id,
                CartItems.menu_item_id == menu_item_id
            )
            result = await db.execute(existing_stmt)
            existing_item = result.scalar_one_or_none()
            
            if existing_item:
                # Update quantity
                existing_item.quantity += quantity
            else:
                # Add new item
                cart_item = CartItems(
                    customer_user_id=user_id,
                    menu_item_id=menu_item_id,
                    quantity=quantity
                )
                db.add(cart_item)
        
        await db.commit()
        return True
        
    except Exception as e:
        await db.rollback()
        if isinstance(e, HTTPException):
            raise e
        raise HTTPException(status_code=500, detail=f"Failed to add items to cart: {str(e)}")

async def get_cart_items(db: AsyncSession, user_id: str) -> Dict:
    """Get all cart items for user"""
    stmt = (
        select(
            CartItems.menu_item_id,
            MenuItems.item_name,
            CartItems.quantity,
            MenuItems.price,
            (CartItems.quantity * MenuItems.price).label('total_price')
        )
        .join(MenuItems, CartItems.menu_item_id == MenuItems.item_id)
        .where(CartItems.customer_user_id == user_id)
    )
    
    result = await db.execute(stmt)
    items = result.fetchall()
    
    cart_items = []
    total_amount = Decimal('0.00')
    total_items = 0
    
    for item in items:
        cart_items.append({
            'menu_item_id': item.menu_item_id,
            'menu_item_name': item.item_name,
            'quantity': item.quantity,
            'unit_price': item.price,
            'total_price': item.total_price
        })
        total_amount += item.total_price
        total_items += item.quantity
    
    return {
        'items': cart_items,
        'total_items': total_items,
        'total_amount': total_amount
    }

async def update_cart_item(db: AsyncSession, user_id: str, menu_item_id: int, quantity: int) -> bool:
    """Update quantity of specific cart item"""
    stmt = select(CartItems).where(
        CartItems.customer_user_id == user_id,
        CartItems.menu_item_id == menu_item_id
    )
    result = await db.execute(stmt)
    cart_item = result.scalar_one_or_none()
    
    if not cart_item:
        raise HTTPException(status_code=404, detail="Item not found in cart")
    
    cart_item.quantity = quantity
    await db.commit()
    return True

async def remove_cart_item(db: AsyncSession, user_id: str, menu_item_id: int) -> bool:
    """Remove specific item from cart"""
    stmt = delete(CartItems).where(
        CartItems.customer_user_id == user_id,
        CartItems.menu_item_id == menu_item_id
    )
    result = await db.execute(stmt)
    
    if result.rowcount == 0:
        raise HTTPException(status_code=404, detail="Item not found in cart")
    
    await db.commit()
    return True

async def clear_cart(db: AsyncSession, user_id: str) -> bool:
    """Clear all items from cart"""
    stmt = delete(CartItems).where(CartItems.customer_user_id == user_id)
    await db.execute(stmt)
    await db.commit()
    return True
