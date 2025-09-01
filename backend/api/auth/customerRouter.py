from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.ext.asyncio import AsyncSession

from api.auth.schema import GoogleLoginRequest, Token, JwtPayload_Customer, OAuthLoginRequest
from core.database import get_session
from core.security import Security, google_oauth

from crud import auth as crud_auth  
from crud import customer as crud_customer       # ← new CRUD module

router = APIRouter(prefix="/customer", tags=["Customer Authentication"])

@router.post(
    "/", summary="Customer OAuth sign-in / sign-up", response_model=Token
)
async def customer_oauth_login(
    payload: GoogleLoginRequest,
    request: Request,  # Add this to get IP address
    db: AsyncSession = Depends(get_session),
):
    if not payload.id_token:
        raise HTTPException(400, "id_token is required")

    # Get IP address
    ip_address = request.client.host if request.client else "unknown"

    # Find or create customer by OAuth
    # For DEV: use google_sub as id_token
    # In production, this should be replaced with actual OAuth verification
    # Here, we simulate extracting email and name from the id_token
    # In a real scenario, verify the token and extract user info
    # For simplicity, we use id_token as email and name in this DEV example
    # user_data = OAuthLoginRequest(oauthEmail=payload.id_token, userName = payload.id_token)
    # dto = await crud_customer.get_or_create_oauth_customer(
    #     db,
    #     provider = user_data.oauthProvider,
    #     user_email=user_data.oauthEmail,
    #     user_name=user_data.userName,
    # )

    # ──────── WITH THIS REAL OAUTH VERIFICATION ────────
    try:
        # Verify Google ID token and extract real user info
        user_info = google_oauth.verify_id_token(payload.id_token)
        
        # Ensure email is verified
        if not user_info.get('email_verified', False):
            raise HTTPException(400, "Google account email is not verified")
        
        # Create OAuth request with verified data
        user_data = OAuthLoginRequest(
            oauthEmail=user_info['email'],
            userName=user_info['name'] or user_info['email'],
            oauthProvider="google"
        )
        
        dto = await crud_customer.get_or_create_oauth_customer(
            db,
            provider=user_data.oauthProvider,
            user_email=user_data.oauthEmail,
            user_name=user_data.userName,
        )
        
    except HTTPException:
        # Re-raise HTTP exceptions (from token verification)
        raise
    except Exception as e:
        raise HTTPException(500, f"OAuth verification failed: {str(e)}")

    await crud_auth.create_login_record(
        db, credential_id=dto.credential_id, ip_address=ip_address, status=1  # 1 = success
    )

    jwt_payload = JwtPayload_Customer(sub=dto.user_id)
    accessToken = Security.createAccessToken(jwt_payload.dict())
    refreshToken = Security.createRefreshToken(jwt_payload.dict())
    return Token(access_token=accessToken, refresh_token=refreshToken)


