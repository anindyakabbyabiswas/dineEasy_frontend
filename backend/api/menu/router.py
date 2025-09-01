from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional, Union

from core.database import get_session
from core.security import (
    admin_or_manager,
    get_current_user_optional,
    user_is_admin,
    JwtPayload_Employee,
    JwtPayload_Customer
)
from crud import menu as crud_menu
from api.menu.schema import (
    MenuItemCreate,
    MenuItemUpdate,
    SearchParams,
    PaginationParams,
    BulkCreateRequest,
    BulkUpdateRequest,
    BulkDeleteRequest,
    StandardResponse,
    # Customer/Public views
    CustomerMenuItemResponse,
    CustomerCategoryGroup,
    CustomerMenuItemsListResponse,
    # Admin views
    AdminMenuItemResponse,
    AdminCategoryGroup,
    AdminMenuItemsListResponse,
)

router = APIRouter(prefix="/menu", tags=["Menu Management"])


# ─────────────────────────── HELPER FUNCTIONS ───────────────────────────

def convert_to_response_format(items, total: int, limit: Optional[int], offset: int, is_admin: bool):
    """Convert items to appropriate response format based on user role"""
    if is_admin:
        return AdminMenuItemsListResponse(
            items=[AdminMenuItemResponse.from_orm(item) for item in items],
            total=total,
            limit=limit,
            offset=offset,
        )
    else:
        return CustomerMenuItemsListResponse(
            items=[CustomerMenuItemResponse.from_orm(item) for item in items],
            total=total,
            limit=limit,
            offset=offset,
        )


def convert_single_item_response(item, is_admin: bool):
    """Convert single item to appropriate response format"""
    if is_admin:
        return AdminMenuItemResponse.from_orm(item)
    else:
        return CustomerMenuItemResponse.from_orm(item)


def convert_categories_response(categories_data, is_admin: bool):
    """Convert categories to appropriate response format"""
    if is_admin:
        admin_categories = []
        for category_group in categories_data:
            admin_items = [AdminMenuItemResponse.from_orm(item) for item in category_group["items"]]
            admin_categories.append(AdminCategoryGroup(
                category_name=category_group["category_name"],
                items=admin_items
            ))
        return admin_categories
    else:
        customer_categories = []
        for category_group in categories_data:
            customer_items = [CustomerMenuItemResponse.from_orm(item) for item in category_group["items"]]
            customer_categories.append(CustomerCategoryGroup(
                category_name=category_group["category_name"],
                items=customer_items
            ))
        return customer_categories


# ═══════════════════════════ READ ENDPOINTS ═══════════════════════════════
# Different views based on user authentication and role

@router.get("/search")
async def search_menu_items(
    query: str = Query(..., min_length=1, description="Search term"),
    limit: int = Query(50, ge=1, le=100, description="Maximum results"),
    offset: int = Query(0, ge=0, description="Results to skip"),
    db: AsyncSession = Depends(get_session),
    current_user: Optional[Union[JwtPayload_Employee, JwtPayload_Customer]] = Depends(get_current_user_optional),
):
    """Search menu items - shows different details based on user role"""
    params = SearchParams(query=query, limit=limit, offset=offset)
    items, total = await crud_menu.search_items(db, params)
    
    is_admin = user_is_admin(current_user)  # ← Clean utility function
    return convert_to_response_format(items, total, limit, offset, is_admin)


@router.get("/")
async def list_menu_items(
    limit: int = Query(None, ge=1, le=1000, description="Maximum results (None = all)"),
    offset: int = Query(0, ge=0, description="Results to skip"),
    db: AsyncSession = Depends(get_session),
    current_user: Optional[Union[JwtPayload_Employee, JwtPayload_Customer]] = Depends(get_current_user_optional),
):
    """List all menu items - shows different details based on user role"""
    params = PaginationParams(limit=limit, offset=offset)
    items, total = await crud_menu.list_items(db, params)
    
    is_admin = user_is_admin(current_user)
    return convert_to_response_format(items, total, limit, offset, is_admin)


@router.get("/category/{category_name}")
async def list_items_by_category(
    category_name: str,
    limit: int = Query(None, ge=1, le=1000, description="Maximum results"),
    offset: int = Query(0, ge=0, description="Results to skip"),
    db: AsyncSession = Depends(get_session),
    current_user: Optional[Union[JwtPayload_Employee, JwtPayload_Customer]] = Depends(get_current_user_optional),
):
    """List menu items by category - shows different details based on user role"""
    params = PaginationParams(limit=limit, offset=offset)
    items, total = await crud_menu.list_by_category(
        db, category_name=category_name, params=params
    )
    
    if not items and total == 0:
        raise HTTPException(
            status_code=404, 
            detail=f"No items found in category '{category_name}'"
        )
    
    is_admin = user_is_admin(current_user)
    return convert_to_response_format(items, total, limit, offset, is_admin)


@router.get("/categories")
async def get_items_grouped_by_categories(
    db: AsyncSession = Depends(get_session),
    current_user: Optional[Union[JwtPayload_Employee, JwtPayload_Customer]] = Depends(get_current_user_optional),
):
    """Get all menu items grouped by categories - shows different details based on user role"""
    categories_data = await crud_menu.list_grouped_by_categories(db)
    
    is_admin = user_is_admin(current_user)
    return convert_categories_response(categories_data, is_admin)


@router.get("/categories/list", response_model=list[str])
async def get_all_categories(db: AsyncSession = Depends(get_session)):
    """Get all distinct category names (same for all users)"""
    return await crud_menu.get_all_categories(db)


@router.get("/{item_id}")
async def get_menu_item(
    item_id: int,
    db: AsyncSession = Depends(get_session),
    current_user: Optional[Union[JwtPayload_Employee, JwtPayload_Customer]] = Depends(get_current_user_optional),
):
    """Get a specific menu item - shows different details based on user role"""
    item = await crud_menu.get_item_by_id(db, item_id=item_id)
    if not item:
        raise HTTPException(
            status_code=404,
            detail=f"Menu item with ID {item_id} not found"
        )
    
    is_admin = user_is_admin(current_user)
    return convert_single_item_response(item, is_admin)


# ═══════════════════════════ ADMIN-ONLY ENDPOINTS ═══════════════════════════════
# Protected with EmployeeRoleChecker - only admin/manager can access

@router.post("/bulk", response_model=list[AdminMenuItemResponse], status_code=status.HTTP_201_CREATED)
async def create_menu_items_bulk(
    request: BulkCreateRequest,
    db: AsyncSession = Depends(get_session),
    current_user: JwtPayload_Employee = Depends(admin_or_manager),
):
    """Create multiple menu items at once (Admin/Manager only)"""
    try:
        # Set created_by for all items
        for item in request.items:
            item.created_by = current_user.sub
            
        new_items = await crud_menu.create_items_bulk(db, request.items)
        return [AdminMenuItemResponse.from_orm(item) for item in new_items]
    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=f"Failed to create menu items: {str(e)}"
        )

@router.put("/bulk", response_model=list[AdminMenuItemResponse])
async def update_menu_items_bulk(
    request: BulkUpdateRequest,
    db: AsyncSession = Depends(get_session),
    current_user: JwtPayload_Employee = Depends(admin_or_manager),
):
    """Update multiple menu items at once (Admin/Manager only)"""
    try:
        # Set updated_by for all items
        for item_id, item_data in request.updates:
            item_data.updated_by = current_user.sub
            
        updated_items = await crud_menu.update_items_bulk(db, request.updates)
        return [AdminMenuItemResponse.from_orm(item) for item in updated_items]
    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=f"Failed to update menu items: {str(e)}"
        )

@router.delete("/bulk", response_model=StandardResponse)
async def delete_menu_items_bulk(
    request: BulkDeleteRequest,
    db: AsyncSession = Depends(get_session),
    current_user: JwtPayload_Employee = Depends(admin_or_manager),
):
    """Delete multiple menu items (Admin/Manager only)"""
    deleted_count = await crud_menu.delete_items_bulk(db, request.item_ids)
    
    return StandardResponse(
        message=f"Successfully deleted {deleted_count} menu items by {current_user.sub}"
    )

@router.post("/", response_model=AdminMenuItemResponse, status_code=status.HTTP_201_CREATED)
async def create_menu_item(
    item_data: MenuItemCreate,
    db: AsyncSession = Depends(get_session),
    current_user: JwtPayload_Employee = Depends(admin_or_manager),
):
    """Create a new menu item (Admin/Manager only)"""
    try:
        item_data.created_by = current_user.sub  # Automatically set from JWT
        new_item = await crud_menu.create_item(db, item_data)
        return AdminMenuItemResponse.from_orm(new_item)
    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=f"Failed to create menu item: {str(e)}"
        )



@router.put("/{item_id}", response_model=AdminMenuItemResponse)
async def update_menu_item(
    item_id: int,
    item_data: MenuItemUpdate,
    db: AsyncSession = Depends(get_session),
    current_user: JwtPayload_Employee = Depends(admin_or_manager),
):
    """Update a menu item (Admin/Manager only)"""
    try:
        item_data.updated_by = current_user.sub  # Automatically set from JWT
        
        updated_item = await crud_menu.update_item(db, item_id=item_id, data=item_data)
        if not updated_item:
            raise HTTPException(
                status_code=404,
                detail=f"Menu item with ID {item_id} not found"
            )
        return AdminMenuItemResponse.from_orm(updated_item)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=f"Failed to update menu item: {str(e)}"
        )


@router.delete("/{item_id}", response_model=StandardResponse)
async def delete_menu_item(
    item_id: int,
    db: AsyncSession = Depends(get_session),
    current_user: JwtPayload_Employee = Depends(admin_or_manager),
):
    """Delete a menu item (Admin/Manager only)"""
    success = await crud_menu.delete_item(db, item_id=item_id)
    if not success:
        raise HTTPException(
            status_code=404,
            detail=f"Menu item with ID {item_id} not found"
        )
    
    return StandardResponse(
        message=f"Menu item with ID {item_id} deleted successfully by {current_user.sub}"
    )



