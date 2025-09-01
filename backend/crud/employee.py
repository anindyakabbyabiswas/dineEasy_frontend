from __future__ import annotations
from dataclasses import dataclass
from datetime import datetime, date
from sqlalchemy import select, update, insert, func
from sqlalchemy.ext.asyncio import AsyncSession
from models.models import Employee, User, UserCredentials, UserCredentialsPassword, UserCredentialsOAuth
from sqlalchemy.exc import IntegrityError
from fastapi import HTTPException
# ── DTOs ────────────────────────────────────────────────────────────────

@dataclass(slots=True)
class RoleDTO:
    role: str
    status: str

@dataclass(slots=True)
class EmployeeInfoDTO:
    user_id: str
    name: str
    email: str | None
    phone_no: str | None
    nid: str
    address: str
    hire_date: datetime
    dob: date
    status: str
    employee_type: str | None
    profile_pic_link: str | None
    hired_by: str | None

@dataclass(slots=True)
class EmployeeListDTO:
    user_id: str
    name: str
    employee_type: str | None
    status: str
    hire_date: datetime
    hired_by: str

# ── Employee Info Operations ────────────────────────────────────────────

async def get_employee_info(db: AsyncSession, *, user_id: str) -> EmployeeInfoDTO | None:
    """Get detailed employee information"""
    stmt = (
        select(
            Employee.user_id,
            Employee.name,        
            Employee.email,       
            Employee.phone_no,   
            Employee.NID,
            Employee.address,
            Employee.hire_date,
            Employee.DOB,
            Employee.status,
            Employee.employee_type,
            Employee.profile_pic_link,
            Employee.hired_by
        )
        .where(Employee.user_id == user_id)  
    )
    
    result = await db.execute(stmt)
    row = result.first()
    
    return EmployeeInfoDTO(*row) if row else None

async def list_employees(db: AsyncSession) -> list[EmployeeListDTO]:
    """List all employees (for admin/manager view)"""
    stmt = (
        select(
            Employee.user_id,
            Employee.name,
            Employee.employee_type,
            Employee.status,
            Employee.hire_date,
            Employee.hired_by
        )
        .order_by(Employee.name)
    )
    
    result = await db.execute(stmt)
    rows = result.fetchall()
    
    return [EmployeeListDTO(*row) for row in rows]

# async def update_employee_basic_info(
#     db: AsyncSession,
#     *,
#     user_id: str,
#     name: str | None = None,
#     email: str | None = None,
#     phone_no: str | None = None,
#     address: str | None = None,
#     profile_pic_link: str | None = None
# ) -> bool:
#     """Update basic employee information (what they can edit themselves)"""
#     user_updates = {}
#     employee_updates = {}
    
#     if name is not None:
#         user_updates["name"] = name
#     if email is not None:
#         user_updates["email"] = email
#     if phone_no is not None:
#         user_updates["phone_no"] = phone_no
    
#     if address is not None:
#         employee_updates["address"] = address
#     if profile_pic_link is not None:
#         employee_updates["profile_pic_link"] = profile_pic_link
    
#     success = True
    
#     if user_updates:
#         stmt = update(User).where(User.user_id == user_id).values(**user_updates)
#         result = await db.execute(stmt)
#         success &= result.rowcount == 1
    
#     if employee_updates:
#         stmt = update(Employee).where(Employee.user_id == user_id).values(**employee_updates)
#         result = await db.execute(stmt)
#         success &= result.rowcount == 1
    
#     if user_updates or employee_updates:
#         await db.commit()
    
#     return success

async def update_employee_basic_info(
    db: AsyncSession,
    *,
    user_id: str,
    name: str | None = None,
    email: str | None = None,
    phone_no: str | None = None,
    address: str | None = None,
    profile_pic_link: str | None = None
) -> bool:
    """Update basic employee information with IntegrityError handling"""
    try:
        # Pre-check for duplicate email
        if email is not None:
            existing_user = await db.execute(
                select(User).where(User.email == email, User.user_id != user_id)
            )
            if existing_user.scalar():
                raise ValueError("Email address is already in use")

        user_updates = {}
        employee_updates = {}

        if name is not None:
            user_updates["name"] = name
        if email is not None:
            user_updates["email"] = email
        if phone_no is not None:
            user_updates["phone_no"] = phone_no
        if address is not None:
            employee_updates["address"] = address
        if profile_pic_link is not None:
            employee_updates["profile_pic_link"] = profile_pic_link

        success = True

        if user_updates:
            stmt = update(User).where(User.user_id == user_id).values(**user_updates)
            result = await db.execute(stmt)
            success &= result.rowcount == 1

        if employee_updates:
            stmt = update(Employee).where(Employee.user_id == user_id).values(**employee_updates)
            result = await db.execute(stmt)
            success &= result.rowcount == 1

        if user_updates or employee_updates:
            await db.commit()

        return success

    except ValueError as ve:
        await db.rollback()
        raise ve
        
    except IntegrityError as ie:
        # Handle database constraint violations
        await db.rollback()
        error_msg = str(ie)
        if "Duplicate entry" in error_msg and "email" in error_msg:
            raise ValueError("Email address is already in use")
        else:
            raise ValueError("Database constraint violation")
            
    except Exception:
        await db.rollback()
        return False



async def update_employee_status(db: AsyncSession, *, user_id: str, status: str) -> bool:
    """Update employee status (admin/manager only)"""
    stmt = (
        update(Employee)
        .where(Employee.user_id == user_id)
        .values(status=status)
    )
    
    result = await db.execute(stmt)
    await db.commit()
    return result.rowcount == 1

async def update_employee_nid(db: AsyncSession, *, user_id: str, nid: str) -> bool:
    """Update employee NID (admin only)"""
    stmt = (
        update(Employee)
        .where(Employee.user_id == user_id)
        .values(NID=nid)
    )
    
    result = await db.execute(stmt)
    await db.commit()
    return result.rowcount == 1

# async def update_employee_full(
#     db: AsyncSession,
#     *,
#     user_id: str,
#     name: str | None = None,
#     email: str | None = None,
#     phone_no: str | None = None,
#     nid: str | None = None,
#     address: str | None = None,
#     status: str | None = None,
#     employee_type: str | None = None,
#     profile_pic_link: str | None = None,
#     hired_by: str | None = None
# ) -> bool:
#     """Full employee update (admin/manager for lower roles)"""
#     user_updates = {}
#     employee_updates = {}
    
#     if name is not None:
#         user_updates["name"] = name
#     if email is not None:
#         user_updates["email"] = email
#     if phone_no is not None:
#         user_updates["phone_no"] = phone_no
    
#     if nid is not None:
#         employee_updates["NID"] = nid
#     if address is not None:
#         employee_updates["address"] = address
#     if status is not None:
#         employee_updates["status"] = status
#     if employee_type is not None:
#         employee_updates["employee_type"] = employee_type
#     if profile_pic_link is not None:
#         employee_updates["profile_pic_link"] = profile_pic_link
#     if hired_by is not None:
#         employee_updates["hired_by"] = hired_by
    
#     success = True
    
#     if user_updates:
#         stmt = update(User).where(User.user_id == user_id).values(**user_updates)
#         result = await db.execute(stmt)
#         success &= result.rowcount == 1
    
#     if employee_updates:
#         stmt = update(Employee).where(Employee.user_id == user_id).values(**employee_updates)
#         result = await db.execute(stmt)
#         success &= result.rowcount == 1
    
#     if user_updates or employee_updates:
#         await db.commit()
    
#     return success

async def update_employee_full(
    db: AsyncSession,
    *,
    user_id: str,
    name: str | None = None,
    email: str | None = None,
    phone_no: str | None = None,
    nid: str | None = None,
    address: str | None = None,
    status: str | None = None,
    employee_type: str | None = None,
    profile_pic_link: str | None = None,
    hired_by: str | None = None
) -> bool:
    """Full employee update with email validation"""
    try:
        # Check for duplicate email if email is being updated
        if email is not None:
            existing_user = await db.execute(
                select(User).where(User.email == email, User.user_id != user_id)
            )
            if existing_user.scalar():
                raise ValueError("Email address is already in use")

        user_updates = {}
        employee_updates = {}

        if name is not None:
            user_updates["name"] = name
        if email is not None:
            user_updates["email"] = email
        if phone_no is not None:
            user_updates["phone_no"] = phone_no
        if nid is not None:
            employee_updates["NID"] = nid
        if address is not None:
            employee_updates["address"] = address
        if status is not None:
            employee_updates["status"] = status
        if employee_type is not None:
            employee_updates["employee_type"] = employee_type
        if profile_pic_link is not None:
            employee_updates["profile_pic_link"] = profile_pic_link
        if hired_by is not None:
            employee_updates["hired_by"] = hired_by

        success = True

        if user_updates:
            stmt = update(User).where(User.user_id == user_id).values(**user_updates)
            result = await db.execute(stmt)
            success &= result.rowcount == 1

        if employee_updates:
            stmt = update(Employee).where(Employee.user_id == user_id).values(**employee_updates)
            result = await db.execute(stmt)
            success &= result.rowcount == 1

        if user_updates or employee_updates:
            await db.commit()

        return success

    except ValueError as ve:
        await db.rollback()
        raise ve
    except Exception:
        await db.rollback()
        return False


# ── Employee Creation ───────────────────────────────────────────────────

# async def create_employee(
#     db: AsyncSession,
#     *,
#     name: str,
#     email: str | None,
#     phone_no: str | None,
#     nid: str,
#     address: str,
#     dob: date,
#     employee_type: str,
#     hired_by: str,
#     password: str | None = None
# ) -> str | None:
#     """Create new employee and return user_id"""
#     try:
#         # Generate simple employee ID: EMP + 10 digits
#         new_uid = await _generate_employee_id(db)
        
#         # Create User
#         await db.execute(
#             insert(User).values(
#                 user_id=new_uid,
#                 name=name,
#                 email=email,
#                 phone_no=phone_no,
#                 user_type="employee"
#             )
#         )
        
#         # Create Employee
#         await db.execute(
#             insert(Employee).values(
#                 user_id=new_uid,
#                 NID=nid,
#                 address=address,
#                 hire_date=datetime.utcnow(),
#                 DOB=dob,
#                 status="active",
#                 employee_type=employee_type,
#                 hired_by=hired_by
#             )
#         )
        
#         # Create password credential if provided
#         if password:
#             cred_row = await db.execute(
#                 insert(UserCredentials)
#                 .values(user_id=new_uid, auth_type="pass")
#                 .returning(UserCredentials.credential_id)
#             )
            
#             cred_id = cred_row.scalar_one()
            
#             await db.execute(
#                 insert(UserCredentialsPassword).values(
#                     credential_id=cred_id,
#                     pass_hash=password  # Should be hashed by caller
#                 )
#             )
        
#         await db.commit()
#         return new_uid
        
#     except Exception:
#         await db.rollback()
#         return None

async def create_employee(
    db: AsyncSession,
    *,
    name: str,
    email: str | None,
    phone_no: str | None,
    nid: str,
    address: str,
    dob: date,
    employee_type: str,
    hired_by: str,
    password: str | None = None
) -> str | None:
    """Create new employee with both validation and IntegrityError handling"""
    try:
        # Pre-check for duplicate email (first line of defense)
        if email:
            existing_user = await db.execute(
                select(User).where(User.email == email)
            )
            if existing_user.scalar():
                raise ValueError("Email address is already in use")

        # Generate employee ID
        new_uid = await _generate_employee_id(db)

        # Create User record
        await db.execute(
            insert(User).values(
                user_id=new_uid,
                name=name,
                email=email,
                phone_no=phone_no,
                user_type="employee"
            )
        )

        # Create Employee record
        await db.execute(
            insert(Employee).values(
                user_id=new_uid,
                NID=nid,
                address=address,
                hire_date=datetime.utcnow(),
                DOB=dob,
                status="active",
                employee_type=employee_type,
                hired_by=hired_by
            )
        )

        # Create password credential if provided
        if password:
            from core.security import Security
            password_hash = Security.getPasswordHash(password)
            
            cred_row = await db.execute(
                insert(UserCredentials)
                .values(user_id=new_uid, auth_type="pass")
                .returning(UserCredentials.credential_id)
            )
            cred_id = cred_row.scalar_one()
            
            await db.execute(
                insert(UserCredentialsPassword).values(
                    credential_id=cred_id,
                    pass_hash=password_hash
                )
            )

        await db.commit()
        return new_uid

    except ValueError as ve:
        # Validation errors from our pre-checks
        await db.rollback()
        raise ve
        
    except IntegrityError as ie:
        # Database constraint violations (backup safety net)
        await db.rollback()
        error_msg = str(ie)
        if "Duplicate entry" in error_msg and "email" in error_msg:
            raise ValueError("Email address is already in use")
        elif "Duplicate entry" in error_msg:
            raise ValueError("Duplicate data detected")
        else:
            # Re-raise other integrity errors
            raise HTTPException(status_code=400, detail="Database constraint violation")
            
    except Exception as e:
        # Any other unexpected errors
        await db.rollback()
        return None


# ── Password Management ─────────────────────────────────────────────────

async def get_current_password_hash(db: AsyncSession, *, user_id: str) -> str | None:
    """Get current password hash for verification"""
    stmt = (
        select(UserCredentialsPassword.pass_hash)
        .select_from(UserCredentials)  
        .join(UserCredentialsPassword, UserCredentials.credential_id == UserCredentialsPassword.credential_id)
        .where(
            UserCredentials.user_id == user_id,  
            UserCredentials.auth_type == "pass",
        )
    )
    
    result = await db.execute(stmt)
    row = result.first()
    return row[0] if row else None

async def change_employee_password(
    db: AsyncSession,
    *,
    user_id: str,
    new_password_hash: str
) -> bool:
    """Change employee password"""
    # Get credential_id for password auth
    stmt = (
        select(UserCredentials.credential_id)
        .where(
            UserCredentials.user_id == user_id,
            UserCredentials.auth_type == "pass"
        )
    )
    
    result = await db.execute(stmt)
    row = result.first()
    
    if not row:
        return False
    
    # Update password
    stmt = (
        update(UserCredentialsPassword)
        .where(UserCredentialsPassword.credential_id == row[0])
        .values(pass_hash=new_password_hash)
    )
    
    result = await db.execute(stmt)
    await db.commit()
    return result.rowcount == 1

async def add_or_update_employee_oauth_credential(
    db: AsyncSession,
    *,
    user_id: str,
    id_token: str,
    provider: str = "google"
) -> bool:
    """Add or update OAuth credential for existing employee using verified ID token"""
    try:
        from core.security import google_oauth
        
        # Verify the ID token and extract user information
        oauth_info = google_oauth.verify_id_token(id_token)
        
        # Extract verified email from the token
        oauth_email = oauth_info['email']   # This is the verified email from Google
        email_verified = oauth_info.get('email_verified', False)
        
        # Ensure email is verified
        if not email_verified:
            raise ValueError("OAuth email is not verified")
        
        # Check if OAuth credential already exists for this user and provider
        existing_stmt = (
            select(UserCredentials.credential_id, UserCredentialsOAuth.credential_id)
            .select_from(UserCredentials)
            .join(UserCredentialsOAuth, UserCredentials.credential_id == UserCredentialsOAuth.credential_id)
            .where(
                UserCredentials.user_id == user_id,
                UserCredentials.auth_type == "oauth",
                UserCredentialsOAuth.oauth_provider == provider
            )
        )
        existing = await db.execute(existing_stmt)
        existing_row = existing.first()
        
        if existing_row:
            # Update existing OAuth credential with new verified email
            oauth_cred_id = existing_row[1]
            stmt = (
                update(UserCredentialsOAuth)
                .where(UserCredentialsOAuth.credential_id == oauth_cred_id)
                .values(oauth_email=oauth_email)  # Update to new verified email from token
            )
            result = await db.execute(stmt)
            success = result.rowcount == 1
        else:
            # Create new OAuth credential
            cred_row = await db.execute(
                insert(UserCredentials)
                .values(user_id=user_id, auth_type="oauth")
                .returning(UserCredentials.credential_id)
            )
            cred_id = cred_row.scalar_one()

            await db.execute(
                insert(UserCredentialsOAuth).values(
                    credential_id=cred_id,
                    oauth_provider=provider,
                    oauth_email=oauth_email  # Store verified email from token
                )
            )
            success = True
        
        await db.commit()
        return success
        
    except ValueError as ve:
        await db.rollback()
        raise ve
    except HTTPException:
        await db.rollback()
        raise
    except Exception as e:
        await db.rollback()
        return False


# ── Search and Filter Operations ────────────────────────────────────────

async def search_employees(
    db: AsyncSession,
    *,
    name: str | None = None,
    employee_type: str | None = None,
    status: str | None = None,
    hired_by: str | None = None,
    page: int = 1,
    size: int = 10
) -> tuple[list[EmployeeListDTO], int]:
    """Search employees with filters and pagination"""
    # Base query
    stmt = (
        select(
            Employee.user_id,
            User.name,
            Employee.employee_type,
            Employee.status,
            Employee.hire_date
        )
        .join(User, Employee.user_id == User.user_id)
    )
    
    # Apply filters
    if name:
        stmt = stmt.where(User.name.ilike(f"%{name}%"))
    if employee_type:
        stmt = stmt.where(Employee.employee_type == employee_type)
    if status:
        stmt = stmt.where(Employee.status == status)
    if hired_by:
        stmt = stmt.where(Employee.hired_by == hired_by)
    
    # Count total records
    count_stmt = select(func.count()).select_from(stmt.subquery())
    total_result = await db.execute(count_stmt)
    total = total_result.scalar()
    
    # Apply pagination
    offset = (page - 1) * size
    stmt = stmt.offset(offset).limit(size).order_by(User.name)
    
    result = await db.execute(stmt)
    rows = result.fetchall()
    
    employees = [EmployeeListDTO(*row) for row in rows]
    return employees, total

async def get_employee_stats(db: AsyncSession) -> dict:
    """Get employee statistics"""
    stats_stmt = (
        select(
            Employee.employee_type,
            Employee.status,
            func.count().label('count')
        )
        .group_by(Employee.employee_type, Employee.status)
    )
    
    result = await db.execute(stats_stmt)
    rows = result.fetchall()
    
    stats = {
        'total_employees': 0,
        'active_employees': 0,
        'admins': 0,
        'managers': 0,
        'chefs': 0,
        'waiters': 0,
        'on_leave': 0,
        'terminated': 0,
        'inactive': 0
    }
    
    for row in rows:
        emp_type, status, count = row
        stats['total_employees'] += count
        
        if status == 'active':
            stats['active_employees'] += count
        elif status == 'on_leave':
            stats['on_leave'] += count
        elif status == 'terminated':
            stats['terminated'] += count
        elif status == 'inactive':
            stats['inactive'] += count
        
        if emp_type == 'admin':
            stats['admins'] += count
        elif emp_type == 'manager':
            stats['managers'] += count
        elif emp_type == 'chef':
            stats['chefs'] += count
        elif emp_type == 'waiter':
            stats['waiters'] += count
    
    return stats

# ── Utility Functions ───────────────────────────────────────────────────

async def _generate_employee_id(db: AsyncSession) -> str:
    """Generate simple employee ID: EMP + 10 digits"""
    stmt = select(func.count()).select_from(Employee)
    count = await db.scalar(stmt)
    count = count or 0
    return f"EMP{count + 1:010d}"

async def get_subordinates(db: AsyncSession, *, manager_id: str) -> list[EmployeeListDTO]:
    """Get all subordinates of a manager"""
    stmt = (
        select(
            Employee.user_id,
            User.name,
            Employee.employee_type,
            Employee.status,
            Employee.hire_date
        )
        .join(User, Employee.user_id == User.user_id)
        .where(Employee.hired_by == manager_id)
        .order_by(User.name)
    )
    
    result = await db.execute(stmt)
    rows = result.fetchall()
    
    return [EmployeeListDTO(*row) for row in rows]

async def check_employee_exists(db: AsyncSession, *, user_id: str) -> bool:
    """Check if employee exists"""
    stmt = select(Employee.user_id).where(Employee.user_id == user_id)
    result = await db.execute(stmt)
    return result.first() is not None

# ── Existing functions (keep unchanged) ─────────────────────────────────

async def get_role_status(
    db: AsyncSession, *, user_id: str) -> RoleDTO | None:
    """
    Return (role, status) for the given employee user_id
    or None if the user is not an employee.
    """
    stmt = select(Employee.employee_type, Employee.status).where(Employee.user_id == user_id)
    result = await db.execute(stmt)
    row = result.first()

    return RoleDTO(*row) if row else None

async def update_status(
    db: AsyncSession, *, user_id: str, new_status: str
) -> bool:
    """
    Set a new employment status; returns True if exactly one row updated.
    """
    stmt = (
        update(Employee)
        .where(Employee.user_id == user_id)
        .values(status=new_status)
    )

    result = await db.execute(stmt)
    await db.commit()
    return result.rowcount == 1
