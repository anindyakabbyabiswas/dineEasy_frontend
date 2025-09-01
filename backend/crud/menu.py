from __future__ import annotations
from datetime import datetime
from typing import Sequence


from sqlalchemy import delete, insert, select, update, func, or_, desc
from sqlalchemy.ext.asyncio import AsyncSession

from models.models import MenuItems
from api.menu.schema import (
    MenuItemCreate,
    MenuItemUpdate,
    SearchParams,
    PaginationParams,
)


# ─────────────────────────── READ OPERATIONS ─────────────────────────────

async def search_items(db: AsyncSession, params: SearchParams) -> tuple[Sequence[MenuItems], int]:
    """Search with name or category or words of description"""
    search_term = f"%{params.query.lower()}%"
    
    # Count query
    count_stmt = (
        select(func.count())
        .select_from(MenuItems)
        .where(
            or_(
                func.lower(MenuItems.item_name).like(search_term),
                func.lower(MenuItems.category).like(search_term),
                func.lower(MenuItems.description).like(search_term),
            )
        )
    )
    total = await db.scalar(count_stmt) or 0
    
    # Data query
    stmt = (
        select(MenuItems)
        .where(
            or_(
                func.lower(MenuItems.item_name).like(search_term),
                func.lower(MenuItems.category).like(search_term),
                func.lower(MenuItems.description).like(search_term),
            )
        )
        .order_by(desc(MenuItems.created_at),MenuItems.item_name)
        .limit(params.limit)
        .offset(params.offset)
    )
    
    result = await db.execute(stmt)
    items = result.scalars().all()
    return items, total


async def list_items(db: AsyncSession, params: PaginationParams) -> tuple[Sequence[MenuItems], int]:
    """List items (maybe all, maybe partial)"""
    # Count total
    count_stmt = select(func.count()).select_from(MenuItems)
    total = await db.scalar(count_stmt) or 0
    
    # Data query
    stmt = select(MenuItems).order_by(desc(MenuItems.created_at)).offset(params.offset)
    
    if params.limit is not None:
        stmt = stmt.limit(params.limit)
    
    result = await db.execute(stmt)
    items = result.scalars().all()
    return items, total


async def list_by_category(
    db: AsyncSession,
    *,
    category_name: str,
    params: PaginationParams
) -> tuple[Sequence[MenuItems], int]:
    """List based on categories - require category name"""
    # Count total for this category
    count_stmt = (
        select(func.count())
        .select_from(MenuItems)
        .where(MenuItems.category == category_name)
    )
    total = await db.scalar(count_stmt) or 0
    
    # Data query
    stmt = (
        select(MenuItems)
        .where(MenuItems.category == category_name)
        .order_by(MenuItems.item_name, desc(MenuItems.created_at))
        .offset(params.offset)
    )
    
    if params.limit is not None:
        stmt = stmt.limit(params.limit)
    
    result = await db.execute(stmt)
    items = result.scalars().all()
    return items, total

async def list_grouped_by_categories(db: AsyncSession) -> list[dict]:
    """Get all menu items grouped by categories"""
    
    # Get all distinct categories
    categories_stmt = (
        select(MenuItems.category)
        .distinct()
        .where(MenuItems.category.is_not(None))
        .order_by(MenuItems.category)
    )
    result = await db.execute(categories_stmt)
    categories = result.scalars().all()
    
    # For each category, get its items
    grouped_data = []
    for category in categories:
        items_stmt = (
            select(MenuItems)
            .where(MenuItems.category == category)
            .order_by(desc(MenuItems.created_at))
        )
        items_result = await db.execute(items_stmt)
        items = items_result.scalars().all()
        
        grouped_data.append({
            "category_name": category,
            "items": items  # SQLAlchemy objects that will be converted by Pydantic
        })
    
    return grouped_data

async def create_item(db: AsyncSession, data: MenuItemCreate) -> MenuItems:
    """Create single menu item"""
    stmt = (
        insert(MenuItems)
        .values(
            item_name=data.name,
            description=data.description,
            category=data.category,
            price=data.price,
            item_image_link=data.image_link,
            created_by=data.created_by,
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow(),
        )
        .returning(MenuItems)
    )
    result = await db.execute(stmt)
    await db.commit()
    return result.scalar_one()


async def create_items_bulk(db: AsyncSession, items_data: list[MenuItemCreate]) -> list[MenuItems]:
    """Create new items (could be multiple at once)"""
    if not items_data:
        return []
    
    values_list = []
    for data in items_data:
        values_list.append({
            "item_name": data.name,
            "description": data.description,
            "category": data.category,
            "price": data.price,
            "item_image_link": data.image_link,
            "created_by": data.created_by,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        })
    
    stmt = insert(MenuItems).returning(MenuItems)
    result = await db.execute(stmt, values_list)
    await db.commit()
    return result.scalars().all()


async def update_item(
    db: AsyncSession, *, item_id: int, data: MenuItemUpdate) -> MenuItems | None:
    """Update single menu item"""
    update_values = {"updated_by": data.updated_by, "updated_at": datetime.utcnow()}
    
    # Only update fields that were provided
    if data.name is not None:
        update_values["item_name"] = data.name
    if data.description is not None:
        update_values["description"] = data.description
    if data.category is not None:
        update_values["category"] = data.category
    if data.price is not None:
        update_values["price"] = data.price
    if data.image_link is not None:
        update_values["item_image_link"] = data.image_link
    
    stmt = (
        update(MenuItems)
        .where(MenuItems.item_id == item_id)
        .values(**update_values)
    )
    result = await db.execute(stmt)
    await db.commit()
    # Check if any rows were updated
    if result.rowcount == 0:
        return None
    
    return await get_item_by_id(db, item_id=item_id)


async def update_items_bulk(
    db: AsyncSession, updates: list[tuple[int, MenuItemUpdate]]) -> list[MenuItems]:
    """Update items (could be multiple at once)"""
    if not updates:
        return []
    
    updated_items = []
    for item_id, data in updates:
        item = await update_item(db, item_id=item_id, data=data)
        if item:
            updated_items.append(item)
    
    return updated_items


async def delete_item(db: AsyncSession, *, item_id: int) -> bool:
    """Delete single menu item"""
    stmt = delete(MenuItems).where(MenuItems.item_id == item_id)
    result = await db.execute(stmt)
    await db.commit()
    return result.rowcount == 1


async def delete_items_bulk(db: AsyncSession, item_ids: list[int]) -> int:
    """Delete multiple menu items, returns count of deleted items"""
    if not item_ids:
        return 0
    
    stmt = delete(MenuItems).where(MenuItems.item_id.in_(item_ids))
    result = await db.execute(stmt)
    await db.commit()
    return result.rowcount


async def get_item_by_id(db: AsyncSession, *, item_id: int) -> MenuItems | None:
    """Get single item by ID"""
    stmt = select(MenuItems).where(MenuItems.item_id == item_id)
    return await db.scalar(stmt)


async def get_all_categories(db: AsyncSession) -> list[str]:
    """Get all distinct category names"""
    stmt = (
        select(MenuItems.category)
        .distinct()
        .where(MenuItems.category.is_not(None))
        .order_by(MenuItems.category)
    )
    result = await db.execute(stmt)
    return result.scalars().all()
