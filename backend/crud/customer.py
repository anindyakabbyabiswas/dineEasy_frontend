from __future__ import annotations
from dataclasses import dataclass
from datetime import datetime
from sqlalchemy import insert, select, func, update
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.exc import IntegrityError

from models.models import (
    User,
    UserCredentials,
    UserCredentialsOAuth,
)

# ── DTOs ────────────────────────────────────────────────────────────────
@dataclass(slots=True)
class OAuthCustomerDTO:
    credential_id: int
    user_id: str

@dataclass(slots=True)
class CustomerInfoDTO:
    user_id: str
    name: str
    email: str
    phone_no: str
    created_at: datetime

# ── public helper ───────────────────────────────────────────────────────
async def get_or_create_oauth_customer(               # ← single entry-point
    db: AsyncSession,
    *,
    provider: str,
    user_email=str,
    user_name=str,
) -> OAuthCustomerDTO:
    """
    1. Try to find an existing customer linked to this Google sub.
    2. If not found, create User + credential rows in one transaction.
    3. Return user_id either way.
    """

    # 1️⃣  lookup
    stmt = (
        select(UserCredentials.credential_id, User.user_id)
        .join(UserCredentials, User.user_id == UserCredentials.user_id)
        .join(UserCredentialsOAuth)
        .where(
            UserCredentials.auth_type == "oauth",
            UserCredentialsOAuth.oauth_provider == provider,
            UserCredentialsOAuth.oauth_email == user_email,
        )
    )
    cid_uid = (await db.execute(stmt)).first()          # tuple | None
 
    if cid_uid:
        return OAuthCustomerDTO(*cid_uid)

    # 2️⃣  create (no existing link)
    new_uid = await _generate_customer_id(db)

    # -- User -------------------------------------------------------------
    await db.execute(
        insert(User).values(
            user_id=new_uid,
            name=user_name or "New Customer",
            email=user_email,
            user_type="customer",
        )
    )

    # -- User_Credentials -------------------------------------------------
    cred_row = await db.execute(
        insert(UserCredentials)
        .values(user_id=new_uid, auth_type="oauth")
        .returning(UserCredentials.credential_id)
    )
    cred_id = cred_row.scalar_one()

    # -- User_Credentials_OAuth ------------------------------------------
    await db.execute(
        insert(UserCredentialsOAuth).values(
            credential_id=cred_id,
            oauth_provider="google",
            oauth_email=user_email,
        )
    )

    await db.commit()
    return OAuthCustomerDTO(cred_id, new_uid)


# ── internal util ───────────────────────────────────────────────────────
async def _generate_customer_id(db: AsyncSession) -> str:
     # SELECT COUNT(*) FROM User WHERE user_type = 'customer'
    stmt = (
        select(func.count())
        .select_from(User)
        .where(User.user_type == "customer")
    )
    cnt = await db.scalar(stmt)            # integer or None
    return f"CUS{(cnt or 0) + 1:010d}"

# ── customer profile ─────────────────────────────────────────────────────
async def get_customer_info(db: AsyncSession, *, user_id: str) -> CustomerInfoDTO | None:
    """Get customer profile information"""
    stmt = select(
        User.user_id,
        User.name,
        User.email,
        User.phone_no,
        User.created_at
    ).where(
        User.user_id == user_id,
        User.user_type == "customer"
    )
    
    result = await db.execute(stmt)
    row = result.first()
    return CustomerInfoDTO(*row) if row else None

async def update_customer_info(
    db: AsyncSession,
    *,
    user_id: str,
    name: str = None,
    email: str = None,
    phone_no: str = None
) -> tuple[bool, str]:  # Return success status and message
    """Update customer profile information with validation"""
    
    # Check email uniqueness if email is being updated
    if email is not None:
        email_exists = await check_email_exists(db, email=email, exclude_user_id=user_id)
        if email_exists:
            return False, "Email already exists for another user"
    
    update_data = {}
    if name is not None:
        update_data['name'] = name
    if email is not None:
        update_data['email'] = email
    if phone_no is not None:
        update_data['phone_no'] = phone_no
    
    if not update_data:
        return False, "No data to update"
    
    try:
        stmt = update(User).where(User.user_id == user_id).values(**update_data)
        result = await db.execute(stmt)
        await db.commit()
        return result.rowcount > 0, "Profile updated successfully"
    except IntegrityError as e:
        await db.rollback()
        if "Duplicate entry" in str(e) and "email" in str(e):
            return False, "Email already exists for another user"
        return False, "Database error occurred"
    except Exception as e:
        await db.rollback()
        return False, f"Update failed: {str(e)}"

# ── manage oauth provider ─────────────────────────────────────────────────
async def check_oauth_email_exists(
    db: AsyncSession,
    *,
    oauth_email: str,
    oauth_provider: str,
    exclude_user_id: str = None
) -> bool:
    """Check if OAuth email already exists for another user"""
    stmt = (
        select(User.user_id)
        .select_from(User)
        .join(UserCredentials, User.user_id == UserCredentials.user_id)
        .join(UserCredentialsOAuth, UserCredentials.credential_id == UserCredentialsOAuth.credential_id)
        .where(
            UserCredentialsOAuth.oauth_email == oauth_email,
            UserCredentialsOAuth.oauth_provider == oauth_provider
        )
    )
    
    if exclude_user_id:
        stmt = stmt.where(User.user_id != exclude_user_id)
    
    result = await db.execute(stmt)
    return result.first() is not None

async def replace_oauth_provider(
    db: AsyncSession,
    *,
    user_id: str,
    new_provider: str,
    new_email: str
) -> tuple[bool, str]:  # Return success status and message
    """Replace OAuth provider with validation"""
    
    # Check if OAuth email already exists for another user
    oauth_exists = await check_oauth_email_exists(
        db, 
        oauth_email=new_email, 
        oauth_provider=new_provider, 
        exclude_user_id=user_id
    )
    
    if oauth_exists:
        return False, f"OAuth email already linked to another account for {new_provider}"
    
    try:
        # Get current credential_id
        cred_stmt = select(UserCredentials.credential_id).where(
            UserCredentials.user_id == user_id,
            UserCredentials.auth_type == "oauth"
        )
        result = await db.execute(cred_stmt)
        cred_row = result.first()
        
        if not cred_row:
            return False, "No OAuth credentials found for user"
        
        # Update OAuth details
        oauth_stmt = update(UserCredentialsOAuth).where(
            UserCredentialsOAuth.credential_id == cred_row[0]
        ).values(
            oauth_provider=new_provider,
            oauth_email=new_email
        )
        
        result = await db.execute(oauth_stmt)
        await db.commit()
        
        if result.rowcount > 0:
            return True, "OAuth provider updated successfully"
        else:
            return False, "No OAuth record found to update"
            
    except IntegrityError as e:
        await db.rollback()
        if "Duplicate entry" in str(e) and "oauth_email" in str(e):
            return False, f"OAuth email already exists for {new_provider}"
        return False, "Database integrity error occurred"
    except Exception as e:
        await db.rollback()
        return False, f"Update failed: {str(e)}"


async def check_email_exists(
    db: AsyncSession,
    *,
    email: str,
    exclude_user_id: str = None
) -> bool:
    """Check if email already exists for another user"""
    stmt = select(User.user_id).where(User.email == email)
    
    if exclude_user_id:
        stmt = stmt.where(User.user_id != exclude_user_id)
    
    result = await db.execute(stmt)
    return result.first() is not None
