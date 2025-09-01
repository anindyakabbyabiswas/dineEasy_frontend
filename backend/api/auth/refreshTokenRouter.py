from fastapi import APIRouter, HTTPException, status, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import datetime
from api.auth.schema import RefreshTokenRequest, Token, JwtPayload_Employee, JwtPayload_Customer
from core.database import get_session
from core.security import Security
from crud import employee as crud_emp
from crud import auth as crud_auth

router = APIRouter(prefix="/token", tags=["Token Management"])

@router.post("/refresh", response_model=Token)
async def refresh_token(
    payload: RefreshTokenRequest,
    db: AsyncSession = Depends(get_session)
):
    """Refresh tokens with blacklist check and rotation"""
    try:
        # Decode refresh token
        token_data = Security.decodeToken(payload.refresh_token)
        
        # Verify token type
        if token_data.get("token_type") != "refresh":
            raise HTTPException(status_code=401, detail="Invalid token type")

        # CRITICAL: Check if refresh token is blacklisted
        jti = token_data.get("jti")
        if not jti:
            raise HTTPException(status_code=401, detail="Token missing JTI")
            
        is_revoked = await crud_auth.is_token_revoked(db, jti)
        if is_revoked:
            raise HTTPException(
                status_code=401,
                detail="Refresh token has been revoked. Please login again."
            )

        user_id = token_data.get("sub")
        user_type = token_data.get("type")

        # SECURITY IMPROVEMENT: Revoke old refresh token IMMEDIATELY (token rotation)
        await crud_auth.revoke_old_refresh_token(
            db,
            jti=jti,
            user_id=user_id,
            expires_at=datetime.fromtimestamp(token_data.get("exp"))
        )

        # Generate new tokens based on user type
        if user_type == "employee":
            role_dto = await crud_emp.get_role_status(db, user_id=user_id)
            if role_dto is None:
                raise HTTPException(status_code=403, detail="Employee not found")
            jwt_payload = JwtPayload_Employee(
                sub=user_id, role=role_dto.role, status=role_dto.status
            )
        elif user_type == "customer":
            jwt_payload = JwtPayload_Customer(sub=user_id)
        else:
            raise HTTPException(status_code=401, detail="Invalid user type")

        # Generate new tokens
        new_access_token = Security.createAccessToken(jwt_payload.dict())
        new_refresh_token = Security.createRefreshToken(jwt_payload.dict())

        return Token(
            access_token=new_access_token,
            refresh_token=new_refresh_token,
            token_type="bearer"
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=401, detail="Invalid or expired refresh token")


# ── OLD CODE BELOW (FOR REFERENCE) ──────────────────────────────────────────────

# from fastapi import APIRouter, HTTPException, status, Depends
# from sqlalchemy.ext.asyncio import AsyncSession

# from api.auth.schema import RefreshTokenRequest, Token, JwtPayload_Employee, JwtPayload_Customer
# from core.database import get_session
# from core.security import Security
# from crud import employee as crud_emp

# router = APIRouter(prefix="/token", tags=["Token Management"])

# @router.post("/refresh", response_model=Token)
# async def refresh_token(
#     payload: RefreshTokenRequest,
#     db: AsyncSession = Depends(get_session)
# ):
#     """
#     Exchange refresh token for NEW access token + NEW refresh token
#     """
#     try:
#         # Decode and validate the refresh token
#         token_data = Security.decodeToken(payload.refresh_token)
        
#         # Verify it's actually a refresh token
#         if token_data.get("token_type") != "refresh":
#             raise HTTPException(
#                 status_code=status.HTTP_401_UNAUTHORIZED, 
#                 detail="Invalid token type"
#             )

#         user_id = token_data.get("sub")
#         user_type = token_data.get("type")

#         if not user_id or not user_type:
#             raise HTTPException(
#                 status_code=status.HTTP_401_UNAUTHORIZED,
#                 detail="Invalid token payload"
#             )

#         # Build new JWT payload based on user type
#         if user_type == "employee":
#             # Get current employee role and status from database
#             role_dto = await crud_emp.get_role_status(db, user_id=user_id)
#             if role_dto is None:
#                 raise HTTPException(
#                     status_code=status.HTTP_403_FORBIDDEN,
#                     detail="Employee record not found"
#                 )
            
#             jwt_payload = JwtPayload_Employee(
#                 sub=user_id, 
#                 role=role_dto.role, 
#                 status=role_dto.status
#             )

#         elif user_type == "customer":
#             jwt_payload = JwtPayload_Customer(sub=user_id)

#         else:
#             raise HTTPException(
#                 status_code=status.HTTP_401_UNAUTHORIZED,
#                 detail="Invalid user type"
#             )

#         # Generate BOTH new access token AND new refresh token
#         new_access_token = Security.createAccessToken(jwt_payload.dict())
#         new_refresh_token = Security.createRefreshToken(jwt_payload.dict())

#         return Token(
#             access_token=new_access_token,
#             refresh_token=new_refresh_token,
#             token_type="bearer"
#         )

#     except HTTPException:
#         raise
#     except Exception:
#         raise HTTPException(
#             status_code=status.HTTP_401_UNAUTHORIZED,
#             detail="Invalid or expired refresh token"
#         )
