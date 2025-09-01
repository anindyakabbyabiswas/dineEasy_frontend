from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List

from crud import auth as crud_auth
from api.auth.schema import LoginHistoryResponse, LoginAnalyticsResponse, JwtPayload_Employee
from core.database import get_session
from core.security import Security, admin_only, any_authenticated_user

# Import all routers
from api.auth.customerRouter import router as customerRouter
from api.auth.employeeRouter import router as employeeRouter
from api.auth.logoutRouter import router as logoutRouter
from api.auth.refreshTokenRouter import router as refreshTokenRouter
from api.auth.oauthTestRouter import router as oauthTestRouter

router = APIRouter(prefix="/login", tags=["Authentication"])

# Include all routers
router.include_router(customerRouter)
router.include_router(employeeRouter)
router.include_router(logoutRouter)
router.include_router(refreshTokenRouter)

@router.get("/login_history/", summary="Login History of Individual User (Anyone)", response_model=LoginHistoryResponse)
async def get_user_login_history(
    current_user: JwtPayload_Employee = Depends(any_authenticated_user),
    db: AsyncSession = Depends(get_session),
    limit: int = 50
):
    records = await crud_auth.get_user_login_history(
        db, user_id=current_user.sub, limit=limit
    )

    if not records:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No login records found for this user"
        )

    return LoginHistoryResponse(
        user_id=current_user.sub,
        user_name=records[0].user_name if records else "",
        records=[
            {
                "login_id": record.login_id,
                "login_time": record.login_time,
                "ip_address": record.ip_address,
                "status": "success" if record.status == 1 else "failed",
                "auth_type": record.auth_type,
            }
            for record in records
        ],
        total_records=len(records)
    )

@router.get("/login_history/{user_id}", summary="Login History of Individual User (Only Admin)", response_model=LoginHistoryResponse)
async def get_user_login_history_admin(
    user_id: str,
    current_user: JwtPayload_Employee = Depends(admin_only),
    db: AsyncSession = Depends(get_session),
    limit: int = 50
):
    """Get login history for a specific user (admin only)"""
    records = await crud_auth.get_user_login_history(
        db, user_id=user_id, limit=limit
    )

    if not records:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No login records found for this user"
        )

    return LoginHistoryResponse(
        user_id=user_id,
        user_name=records[0].user_name if records else "",
        records=[
            {
                "login_id": record.login_id,
                "login_time": record.login_time,
                "ip_address": record.ip_address,
                "status": "success" if record.status == 1 else "failed",
                "auth_type": record.auth_type,
            }
            for record in records
        ],
        total_records=len(records)
    )

@router.get("/analytics", response_model=LoginAnalyticsResponse)
async def get_login_analytics(
    current_user: JwtPayload_Employee = Depends(admin_only),
    db: AsyncSession = Depends(get_session)
):
    """Get login analytics (admin only)"""
    analytics = await crud_auth.get_login_analytics(db)
    return LoginAnalyticsResponse(**analytics)


# from fastapi import APIRouter, Depends, HTTPException, status
# from sqlalchemy.ext.asyncio import AsyncSession
# from typing import List

# from crud import auth as crud_auth
# from api.auth.schema import LoginHistoryResponse, LoginAnalyticsResponse, JwtPayload_Employee
# from core.database import get_session
# from core.security import Security, admin_only, any_authenticated_user

# from api.auth.customerRouter import router as customerRouter
# from api.auth.employeeRouter import router as employeeRouter
# from api.auth.refreshTokenRouter import router as refreshTokenRouter

# router = APIRouter(prefix="/login", tags=["Authentication"])
# router.include_router(customerRouter)
# router.include_router(employeeRouter)
# router.include_router(refreshTokenRouter)

# @router.get("/login_history/", summary = "Login History of Individual User (Anyone)", response_model=LoginHistoryResponse)
# async def get_user_login_history(
#     current_user: JwtPayload_Employee = Depends(any_authenticated_user),
#     db: AsyncSession = Depends(get_session),
#     limit: int = 50
# ):
    
#     records = await crud_auth.get_user_login_history(
#         db, user_id=current_user.sub, limit=limit
#     )
    
#     if not records:
#         raise HTTPException(
#             status_code=status.HTTP_404_NOT_FOUND,
#             detail="No login records found for this user"
#         )
    
#     return LoginHistoryResponse(
#         user_id=current_user.sub,
#         user_name=records[0].user_name if records else "",
#         records=[
#             {
#                 "login_id": record.login_id,
#                 "login_time": record.login_time,
#                 "ip_address": record.ip_address,
#                 "status": "success" if record.status == 1 else "failed",
#                 "auth_type": record.auth_type,
#             }
#             for record in records
#         ],
#         total_records=len(records)
#     )

# @router.get("/login_history/{user_id}", summary = "Login History of Individual User (Only Admin)", response_model=LoginHistoryResponse)
# async def get_user_login_history(
#     user_id: str,
#     current_user: JwtPayload_Employee = Depends(admin_only),
#     db: AsyncSession = Depends(get_session),
#     limit: int = 50
# ):
#     """Get login history for a specific user (admin only)"""
    
#     records = await crud_auth.get_user_login_history(
#         db, user_id=user_id, limit=limit
#     )
    
#     if not records:
#         raise HTTPException(
#             status_code=status.HTTP_404_NOT_FOUND,
#             detail="No login records found for this user"
#         )
    
#     return LoginHistoryResponse(
#         user_id=user_id,
#         user_name=records[0].user_name if records else "",
#         records=[
#             {
#                 "login_id": record.login_id,
#                 "login_time": record.login_time,
#                 "ip_address": record.ip_address,
#                 "status": "success" if record.status == 1 else "failed",
#                 "auth_type": record.auth_type,
#             }
#             for record in records
#         ],
#         total_records=len(records)
#     )

# @router.get("/analytics", response_model=LoginAnalyticsResponse)
# async def get_login_analytics(
#     current_user: JwtPayload_Employee = Depends(admin_only),
#     db: AsyncSession = Depends(get_session)
# ):
#     """Get login analytics (admin only)"""
    
#     analytics = await crud_auth.get_login_analytics(db)
#     return LoginAnalyticsResponse(**analytics)