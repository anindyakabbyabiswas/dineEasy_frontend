from fastapi import APIRouter, HTTPException, status, Depends, Request
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import ValidationError

from api.auth.schema import EmployeeLoginRequest, GoogleLoginRequest, Token, JwtPayload_Employee
from core.database import get_session
from core.security import Security, google_oauth

from crud import auth as crud_auth        # authentication look-ups
from crud import employee as crud_emp     # role / status look-ups


router = APIRouter(prefix="/employee", tags=["Employee Authentication"])


@router.post("/", summary="Employee Authencication with employee ID and Password", response_model=Token, status_code=status.HTTP_200_OK)
async def employee_login(payload: EmployeeLoginRequest, request: Request, db: AsyncSession = Depends(get_session)):
    # Validate input
    if not payload.employeeID or not payload.password:
        raise HTTPException(status_code=400, detail="Employee ID and Password are required")
    # Get IP address
    ip_address = request.client.host if request.client else "unknown"

    # Find employee by ID
    dto = await crud_auth.get_password_dto(db, user_id=payload.employeeID)
    
    # Check if employee exists or password is incorrect
    if not dto or not Security.verifyPassword(payload.password, dto.pass_hash):
        if dto and dto.credential_id:
            await crud_auth.create_login_record(
                db, credential_id=dto.credential_id, ip_address=ip_address, status=0  # 0 = failed
            )
        raise HTTPException(status_code=401, detail="Invalid Employee ID or Password")

    if dto.user_type != "employee":
        await crud_auth.create_login_record(
                db, credential_id=dto.credential_id, ip_address=ip_address, status=0  # 0 = failed
            )
        raise HTTPException(403, "User is not an employee")

    # And after successful token creation, before the return statement:
    # Log successful attempt
    await crud_auth.create_login_record(
        db, credential_id=dto.credential_id, ip_address=ip_address, status=1  # 1 = success
    )

    # Create JWT payload for the employee
    role_dto = await crud_emp.get_role_status(db, user_id=dto.user_id)
    if role_dto is None:
        raise HTTPException(403, "Employee record missing")
    jwt_payload = JwtPayload_Employee(sub=dto.user_id, role=role_dto.role, status=role_dto.status)
    accessToken = Security.createAccessToken(jwt_payload.dict())
    refreshToken = Security.createRefreshToken(jwt_payload.dict())

    # Log successful attempt
    if dto.credential_id:
        await crud_auth.create_login_record(
            db, credential_id=dto.credential_id, ip_address=ip_address, status=1  # 1 = success
        )
    return Token(access_token=accessToken, refresh_token=refreshToken)

@router.post("/oauth", summary="Employee Authencication with Oauth", response_model=Token)
async def employee_login_oauth(payload: GoogleLoginRequest, request: Request, db: AsyncSession = Depends(get_session)):
    # Find employee by unique Google OAuth user ID
    # For DEV: use google_sub as id_token
    # In production, this should be replaced with actual OAuth verification
    # Validate input
    if not payload.id_token:
        raise HTTPException(status_code=400, detail="id_token is required")
    # Get IP address
    ip_address = request.client.host if request.client else "unknown"

    try:
        # VERIFY TOKEN FIRST (like customers do)
        user_info = google_oauth.verify_id_token(payload.id_token)
        
        if not user_info.get('email_verified', False):
            raise HTTPException(400, "Google account email is not verified")
        
        # ✅ USE VERIFIED EMAIL
        dto = await crud_auth.get_oauth_dto(
            db,
            provider="google",
            provider_email=user_info['email'],  # Use verified email, not raw token!
        )

        if dto is None or dto.user_type != "employee":
            raise HTTPException(401, "Unknown OAuth token or not an employee")
        role_dto = await crud_emp.get_role_status(db, user_id=dto.user_id)
        if role_dto is None:
            raise HTTPException(403, "Employee record missing")
        jwt_payload = JwtPayload_Employee(sub=dto.user_id, role=role_dto.role, status=role_dto.status)
        accessToken = Security.createAccessToken(jwt_payload.dict())
        refreshToken = Security.createRefreshToken(jwt_payload.dict())

        if dto.credential_id:
            await crud_auth.create_login_record(
                db, credential_id=dto.credential_id, ip_address=ip_address, status=1  # 1 = success
            )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, f"OAuth verification failed: {str(e)}")
    
    return Token(access_token=accessToken, refresh_token=refreshToken)
