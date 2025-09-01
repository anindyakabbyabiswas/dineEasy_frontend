from __future__ import annotations
import uuid
from datetime import datetime, timedelta
from dataclasses import dataclass
from typing import List
from sqlalchemy import select, delete, insert, update, func, or_
from sqlalchemy.ext.asyncio import AsyncSession

from models.models import (
    User,                       # base table – has user_type
    UserCredentials,            # FK ⇒ User.user_id
    UserCredentialsPassword,    # stores pass_hash
    UserCredentialsOAuth,      # stores provider + sub/email
    LoginRecords,
    RevokedTokens
)

# ── DTOs returned to routers ────────────────────────────────────────────────────
@dataclass(slots=True)
class PasswordDTO:
    credential_id: int
    user_id: str
    user_type: str          # "customer" | "employee"
    pass_hash: str

@dataclass(slots=True)
class OAuthDTO:
    credential_id: int
    user_id: str
    user_type: str          # "customer" | "employee"

@dataclass(slots=True)
class LoginRecordDTO:
    login_id: int
    credential_id: int
    login_time: datetime
    ip_address: str
    status: int
    user_name: str
    auth_type: str
# ───────────────────── 1️⃣  password-based login ───────────────────────────────
async def get_password_dto(db: AsyncSession, *, user_id: str) -> PasswordDTO | None:
    """
    SELECT U.user_id, U.user_type, P.pass_hash
    FROM User AS U JOIN User_Credentials C  ON C.user_id = U.user_id AND C.auth_type='pass'
    JOIN User_Credentials_Password P ON P.credential_id = C.credential_id
    WHERE U.user_id = :user_id
    """
    stmt = (
        select(
            UserCredentials.credential_id,
            User.user_id,
            User.user_type,
            UserCredentialsPassword.pass_hash,
        )
        .join(UserCredentials, User.user_id == UserCredentials.user_id)
        .join(UserCredentialsPassword, UserCredentials.credential_id == UserCredentialsPassword.credential_id)
        .where(
            User.user_id == user_id,
            UserCredentials.auth_type == "pass",
        )
    )

    row = (await db.execute(stmt)).first()          # tuple | None
    return PasswordDTO(*row) if row else None


# ───────────────────── 2️⃣  OAuth (Google, etc.) login ─────────────────────────
async def get_oauth_dto(db: AsyncSession, *, provider: str = "google", provider_email: str,          # Google “sub” in your DEV flow
) -> OAuthDTO | None:
    """
    SELECT U.user_id, U.user_type
    FROM User AS U
      JOIN User_Credentials            C  ON C.user_id = U.user_id
      JOIN User_Credentials_OAuth      O  ON O.credential_id = C.credential_id
    WHERE C.auth_type='oauth'
      AND O.oauth_provider = :provider
      AND (O.oauth_email = :provider_user_id OR
           O.oauth_provider_user_id = :provider_user_id) -- choose the column you store
    """
    O = UserCredentialsOAuth
    stmt = (
        select(UserCredentials.credential_id, User.user_id, User.user_type)
        .join(UserCredentials, User.user_id == UserCredentials.user_id)
        .join(O)
        .where(
            UserCredentials.auth_type == "oauth",
            O.oauth_provider == provider,
            # pick whichever column you store the unique ID in:
            (O.oauth_email == provider_email)
        )
    )

    row = (await db.execute(stmt)).first()          # (user_id, user_type) | None
    return OAuthDTO(*row) if row else None

async def create_login_record(
    db: AsyncSession,
    *,
    credential_id: int,
    ip_address: str,
    status: int  # 0 = failed, 1 = success
) -> None:
    """Create a login record"""
    stmt = insert(LoginRecords).values(
        credential_id=credential_id,
        ip_address=ip_address,
        status=status,
    )
    await db.execute(stmt)
    await db.commit()


# ───────────────────── Login Records ─────────────────────────────
async def get_user_login_history(
    db: AsyncSession,
    *,
    user_id: str,
    limit: int = 50
) -> List[LoginRecordDTO]:
    """Get login history for a specific user"""
    stmt = (
        select(
            LoginRecords.login_id,
            LoginRecords.credential_id,
            LoginRecords.login_time,
            LoginRecords.ip_address,
            LoginRecords.status,
            User.name,
            UserCredentials.auth_type
        )
        .select_from(LoginRecords)
        .join(UserCredentials, LoginRecords.credential_id == UserCredentials.credential_id)
        .join(User, UserCredentials.user_id == User.user_id)
        .where(User.user_id == user_id)
        .order_by(LoginRecords.login_time.desc())
        .limit(limit)
    )
    
    result = await db.execute(stmt)
    records = result.fetchall()
    
    return [LoginRecordDTO(*record) for record in records]

async def get_login_analytics(db: AsyncSession) -> dict:
    """Get login analytics for admin dashboard"""
    from sqlalchemy import text
    
    # Failed logins in last 24 hours
    failed_logins = await db.scalar(
        select(func.count(LoginRecords.login_id))
        .where(
            LoginRecords.status == 0,
            LoginRecords.login_time >= func.now() - text("INTERVAL 24 HOUR")
        )
    )
    
    # Successful logins in last 24 hours
    successful_logins = await db.scalar(
        select(func.count(LoginRecords.login_id))
        .where(
            LoginRecords.status == 1,
            LoginRecords.login_time >= func.now() - text("INTERVAL 24 HOUR")
        )
    )
    
    return {
        "last_24_hours": {
            "successful_logins": successful_logins or 0,
            "failed_logins": failed_logins or 0,
            "success_rate": f"{(successful_logins / (successful_logins + failed_logins) * 100):.2f}%" if (successful_logins + failed_logins) > 0 else "0%"
        }
    }


async def add_revoked_token(
    db: AsyncSession, 
    jti: str, 
    user_id: str, 
    token_type: str, 
    expires_at: datetime
) -> bool:
    """Add token to revocation blacklist"""
    try:
        revoked_token = RevokedTokens(
            jti=jti,
            user_id=user_id,
            token_type=token_type,
            expires_at=expires_at
        )
        db.add(revoked_token)
        await db.commit()
        return True
    except Exception:
        await db.rollback()
        return False

async def is_token_revoked(db: AsyncSession, jti: str) -> bool:
    """Check if token is in blacklist"""
    try:
        stmt = select(RevokedTokens.id).where(RevokedTokens.jti == jti)
        result = await db.execute(stmt)
        return result.scalar() is not None
    except Exception:
        return True  # Fail secure - treat as revoked on error

async def revoke_user_tokens(
    db: AsyncSession, 
    access_token: str, 
    refresh_token: str, 
    user_id: str
) -> bool:
    """Revoke both access and refresh tokens for logout"""
    try:
        from core.security import Security
        
        # Decode tokens to get JTI and expiry
        access_data = Security.decodeToken(access_token)
        refresh_data = Security.decodeToken(refresh_token)
        
        # Add both tokens to blacklist
        access_success = await add_revoked_token(
            db,
            jti=access_data.get("jti"),
            user_id=user_id,
            token_type="access",
            expires_at=datetime.fromtimestamp(access_data.get("exp"))
        )
        
        refresh_success = await add_revoked_token(
            db,
            jti=refresh_data.get("jti"),
            user_id=user_id,
            token_type="refresh", 
            expires_at=datetime.fromtimestamp(refresh_data.get("exp"))
        )
        
        return access_success and refresh_success
    except Exception:
        return False

async def cleanup_expired_revoked_tokens(db: AsyncSession) -> int:
    """Remove expired tokens from blacklist (run periodically)"""
    try:
        stmt = delete(RevokedTokens).where(RevokedTokens.expires_at < func.now())
        result = await db.execute(stmt)
        await db.commit()
        return result.rowcount
    except Exception:
        await db.rollback()
        return 0
    
async def revoke_old_refresh_token(
    db: AsyncSession,
    jti: str,
    user_id: str,
    expires_at: datetime
) -> bool:
    """Revoke old refresh token during token rotation"""
    try:
        revoked_token = RevokedTokens(
            jti=jti,
            user_id=user_id,
            token_type="refresh",
            expires_at=expires_at
        )
        db.add(revoked_token)
        await db.commit()
        return True
    except Exception:
        await db.rollback()
        return False

async def revoke_all_user_tokens(db: AsyncSession, user_id: str) -> bool:
    """Revoke ALL tokens for a user immediately (nuclear option)"""
    try:
        # Create a special marker to invalidate all tokens for this user
        special_jti = f"USER_REVOKED_{user_id}_{str(uuid.uuid4())}"
        
        revoked_token = RevokedTokens(
            jti=special_jti,
            user_id=user_id,
            token_type="access",  # This will be checked for both access and refresh
            expires_at=datetime.utcnow() + timedelta(days=7)  # Keep for a week for cleanup
        )
        db.add(revoked_token)
        await db.commit()
        return True
    except Exception:
        await db.rollback()
        return False

async def is_user_tokens_revoked(db: AsyncSession, user_id: str) -> bool:
    """Check if ALL tokens for a user have been revoked"""
    try:
        stmt = select(RevokedTokens.id).where(
            RevokedTokens.user_id == user_id,
            RevokedTokens.jti.like('USER_REVOKED_%')
        )
        result = await db.execute(stmt)
        return result.scalar() is not None
    except Exception:
        return False
