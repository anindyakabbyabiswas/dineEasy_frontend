from fastapi import APIRouter, HTTPException, status, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import ValidationError

from core.database import get_session
from core.security import customers_only

from crud import customer as crud_customer

from api.auth.schema import JwtPayload_Customer
from api.customer.schema import (
    CustomerInfoResponse, 
    CustomerUpdateRequest, 
    OAuthUpdateRequest,
    CustomerProfileUpdateResponse,
    OAuthUpdateResponse
)


router = APIRouter(prefix="/customer", tags=["Customer"])


@router.get("/profile", summary="Customer Info", response_model=CustomerInfoResponse)
async def get_my_profile(
    current_user: JwtPayload_Customer = Depends(customers_only),
    db: AsyncSession = Depends(get_session)
):
    """Get current customer's profile information"""
    customer_info = await crud_customer.get_customer_info(
        db, user_id=current_user.sub
    )
    
    if not customer_info:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Customer profile not found"
        )
    
    return CustomerInfoResponse(
        user_id=customer_info.user_id,
        name=customer_info.name,
        email=customer_info.email,
        phone_no=customer_info.phone_no,
        created_at=customer_info.created_at
    )

@router.put("/profile", response_model=CustomerProfileUpdateResponse)
async def update_my_profile(
    profile_data: CustomerUpdateRequest,
    current_user: JwtPayload_Customer = Depends(customers_only),
    db: AsyncSession = Depends(get_session)
):
    """Update current customer's profile information with error handling"""
    
    success, message = await crud_customer.update_customer_info(
        db,
        user_id=current_user.sub,
        name=profile_data.name,
        email=profile_data.email,
        phone_no=profile_data.phone_no
    )
    
    if not success:
        if "Email already exists" in message:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=message
            )
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=message
            )
    
    return CustomerProfileUpdateResponse(
        success=True,
        message=message
    )

@router.put("/oauth", response_model=CustomerProfileUpdateResponse)
async def replace_my_oauth(
    oauth_data: OAuthUpdateRequest,
    current_user: JwtPayload_Customer = Depends(customers_only),
    db: AsyncSession = Depends(get_session)
):
    """Replace customer's OAuth provider with error handling"""
    
    success, message = await crud_customer.replace_oauth_provider(
        db,
        user_id=current_user.sub,
        new_provider=oauth_data.provider,
        new_email=oauth_data.oauth_email
    )
    
    if not success:
        if "already linked" in message or "already exists" in message:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=message
            )
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=message
            )
    
    return OAuthUpdateResponse(
        success=True,
        message=message,
        provider=oauth_data.provider,
        oauth_email=oauth_data.oauth_email
    )