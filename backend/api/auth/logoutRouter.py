from fastapi import APIRouter, HTTPException, status, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from api.auth.schema import LogoutRequest, LogoutResponse
from core.database import get_session
from core.security import Security
from crud import auth as crud_auth

router = APIRouter(prefix="/logout", tags=["Authentication - Logout"])

@router.post("/", response_model=LogoutResponse)
async def logout_user(
    payload: LogoutRequest,
    db: AsyncSession = Depends(get_session)
):
    """Logout user by blacklisting both access and refresh tokens"""
    try:
        # Validate both tokens
        access_data = Security.decodeToken(payload.access_token)
        refresh_data = Security.decodeToken(payload.refresh_token)
        
        # Verify token types
        if access_data.get("token_type") != "access":
            raise HTTPException(status_code=400, detail="Invalid access token type")
        if refresh_data.get("token_type") != "refresh":
            raise HTTPException(status_code=400, detail="Invalid refresh token type")

        # Verify same user
        if access_data.get("sub") != refresh_data.get("sub"):
            raise HTTPException(status_code=400, detail="Token mismatch")

        user_id = access_data.get("sub")
        
        # Revoke both tokens
        success = await crud_auth.revoke_user_tokens(
            db,
            access_token=payload.access_token,
            refresh_token=payload.refresh_token,
            user_id=user_id
        )
        
        if success:
            return LogoutResponse(
                message="Logged out successfully",
                success=True
            )
        else:
            raise HTTPException(status_code=400, detail="Logout failed")

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid tokens")
