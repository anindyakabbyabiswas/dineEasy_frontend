from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from datetime import date, datetime

# Fixed import path (assuming security.py is in root, not core/)
from core.security import (
    employees_only, admin_only, admin_or_manager, Security, role_is
)
from api.auth.schema import JwtPayload_Employee
from api.employee.schema import (
    EmployeeBasicUpdateRequest, EmployeeStatusUpdateRequest, EmployeeNIDUpdateRequest,
    EmployeeFullUpdateRequest, CreateEmployeeRequest, ChangePasswordRequest, AddOAuthRequest,
    EmployeeInfoMinimalResponse, EmployeeInfoResponse, EmployeeListResponse, 
    MessageResponse, CreateEmployeeResponse
)
from crud.employee import (
    get_employee_info, list_employees, update_employee_basic_info,
    update_employee_status, update_employee_nid, update_employee_full,
    create_employee, change_employee_password, add_or_update_employee_oauth_credential,
    get_current_password_hash  # Added this import
)
from core.database import get_session as get_db

router = APIRouter(prefix="/employee", tags=["Employee"])

# ── Employee Info Endpoints ─────────────────────────────────────────────

@router.get("/info/minimal", summary="Current Employee Minimal Info", response_model=EmployeeInfoMinimalResponse)
async def get_my_minimal_info(
    current_user: JwtPayload_Employee = Depends(employees_only),
    db: AsyncSession = Depends(get_db)
):
    """Get current employee's minimal information"""
    employee_info = await get_employee_info(db, user_id=current_user.sub)
    
    if not employee_info:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Employee not found"
        )
    
    return EmployeeInfoMinimalResponse(
        user_id=employee_info.user_id,
        name=employee_info.name,
        employee_type=employee_info.employee_type,
        status=employee_info.status,
        profile_pic_link=employee_info.profile_pic_link,
    )

@router.get("/info", summary="Current Employee Full Info", response_model=EmployeeInfoResponse)
async def get_my_info(
    current_user: JwtPayload_Employee = Depends(employees_only),
    db: AsyncSession = Depends(get_db)
):
    """Get current employee's complete information"""
    employee_info = await get_employee_info(db, user_id=current_user.sub)
    
    if not employee_info:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Employee not found"
        )
    
    return EmployeeInfoResponse(
        user_id=employee_info.user_id,
        name=employee_info.name,
        email=employee_info.email,
        phone_no=employee_info.phone_no,
        nid=employee_info.nid,
        address=employee_info.address,
        hire_date=str(employee_info.hire_date),
        dob=str(employee_info.dob),
        status=employee_info.status,
        employee_type=employee_info.employee_type,
        profile_pic_link=employee_info.profile_pic_link,
        hired_by=employee_info.hired_by
    )

@router.get("/info/{user_id}", response_model=EmployeeInfoResponse)
async def get_employee_info_by_id(
    user_id: str,
    current_user: JwtPayload_Employee = Depends(admin_or_manager),
    db: AsyncSession = Depends(get_db)
):
    """Get specific employee's information (admin/manager only)"""
    employee_info = await get_employee_info(db, user_id=user_id)
    
    if not employee_info:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Employee not found"
        )
    
    # Additional check: managers can only view non-admin employees
    if current_user.role == "manager" and employee_info.employee_type == "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Managers cannot view admin information"
        )
    
    return EmployeeInfoResponse(
        user_id=employee_info.user_id,
        name=employee_info.name,
        email=employee_info.email,
        phone_no=employee_info.phone_no,
        nid=employee_info.nid,
        address=employee_info.address,
        hire_date=str(employee_info.hire_date),
        dob=str(employee_info.dob),
        status=employee_info.status,
        employee_type=employee_info.employee_type,
        profile_pic_link=employee_info.profile_pic_link,
        hired_by=employee_info.hired_by
    )

@router.get("/list", response_model=List[EmployeeListResponse])
async def get_employees_list(
    current_user: JwtPayload_Employee = Depends(admin_or_manager),
    db: AsyncSession = Depends(get_db)
):
    """List all employees (admin/manager only)"""
    employees = await list_employees(db)
    
    # Filter based on role using role_is
    if not role_is(current_user, ["admin"]):
        # Managers can only see non-admin employees
        employees = [emp for emp in employees if emp.employee_type != "admin"]
    
    return [
        EmployeeListResponse(
            user_id=emp.user_id,
            name=emp.name,
            employee_type=emp.employee_type,
            status=emp.status,
            hire_date=str(emp.hire_date),
            hired_by = emp.hired_by
        )
        for emp in employees
    ]

# ── Employee Update Endpoints ───────────────────────────────────────────

# @router.put("/info", response_model=MessageResponse)
# async def update_my_info(
#     update_data: EmployeeBasicUpdateRequest,
#     current_user: JwtPayload_Employee = Depends(employees_only),
#     db: AsyncSession = Depends(get_db)
# ):
#     """Update current employee's basic information"""
#     success = await update_employee_basic_info(
#         db,
#         user_id=current_user.sub,
#         name=update_data.name,
#         email=update_data.email,
#         phone_no=update_data.phone_no,
#         address=update_data.address,
#         profile_pic_link=update_data.profile_pic_link
#     )
    
#     if not success:
#         raise HTTPException(
#             status_code=status.HTTP_400_BAD_REQUEST,
#             detail="Failed to update employee information"
#         )
    
#     return MessageResponse(message="Employee information updated successfully")

@router.put("/info", response_model=MessageResponse)
async def update_my_info(
    update_data: EmployeeBasicUpdateRequest,
    current_user: JwtPayload_Employee = Depends(employees_only),
    db: AsyncSession = Depends(get_db)
):
    """Update current employee's basic information"""
    try:
        success = await update_employee_basic_info(
            db,
            user_id=current_user.sub,
            name=update_data.name,
            email=update_data.email,
            phone_no=update_data.phone_no,
            address=update_data.address,
            profile_pic_link=update_data.profile_pic_link
        )

        if not success:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Failed to update employee information"
            )

        return MessageResponse(message="Employee information updated successfully")

    except ValueError as ve:
        # Handle validation errors (including duplicate email)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(ve)
        )


@router.put("/status/{user_id}", response_model=MessageResponse)
async def update_employee_status_by_id(
    user_id: str,
    status_data: EmployeeStatusUpdateRequest,
    current_user: JwtPayload_Employee = Depends(admin_or_manager),
    db: AsyncSession = Depends(get_db)
):
    """Update employee status (admin/manager only)"""
    # Check if target employee exists and get their role
    target_employee = await get_employee_info(db, user_id=user_id)
    if not target_employee:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Employee not found"
        )
    
    # Check permissions using role_is
    if not role_is(current_user, ["admin", "manager"]):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Insufficient permissions"
        )
    
    success = await update_employee_status(db, user_id=user_id, status=status_data.status)
    
    if not success:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to update employee status"
        )
    
    return MessageResponse(message="Employee status updated successfully")

@router.put("/nid/{user_id}", response_model=MessageResponse)
async def update_employee_nid_by_id(
    user_id: str,
    nid_data: EmployeeNIDUpdateRequest,
    current_user: JwtPayload_Employee = Depends(admin_only),
    db: AsyncSession = Depends(get_db)
):
    """Update employee NID (admin only)"""
    success = await update_employee_nid(db, user_id=user_id, nid=nid_data.nid)
    
    if not success:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to update employee NID"
        )
    
    return MessageResponse(message="Employee NID updated successfully")

@router.put("/full/{user_id}", response_model=MessageResponse)
async def update_employee_full_by_id(
    user_id: str,
    update_data: EmployeeFullUpdateRequest,
    current_user: JwtPayload_Employee = Depends(admin_or_manager),
    db: AsyncSession = Depends(get_db)
):
    """Full employee update (admin for all, manager for chef/waiter only)"""
    # Check if target employee exists and get their role
    target_employee = await get_employee_info(db, user_id=user_id)
    if not target_employee:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Employee not found"
        )
    
    # Check permissions using role_is
    if role_is(current_user, ["admin"]):
        # Admin can edit anyone
        pass
    elif role_is(current_user, ["manager"]) and target_employee.employee_type in ["chef", "waiter"]:
        # Manager can edit chef/waiter only
        pass
    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Insufficient permissions to edit this employee"
        )
    
    success = await update_employee_full(
        db,
        user_id=user_id,
        name=update_data.name,
        email=update_data.email,
        phone_no=update_data.phone_no,
        nid=update_data.nid,
        address=update_data.address,
        status=update_data.status,
        employee_type=update_data.employee_type,
        profile_pic_link=update_data.profile_pic_link,
    )
    
    if not success:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to update employee information"
        )
    
    return MessageResponse(message="Employee information updated successfully")

# ── Employee Creation Endpoints ─────────────────────────────────────────

# @router.post("/create/admin-manager", response_model=CreateEmployeeResponse)
# async def create_admin_or_manager(
#     employee_data: CreateEmployeeRequest,
#     current_user: JwtPayload_Employee = Depends(admin_only),
#     db: AsyncSession = Depends(get_db)
# ):
#     """Create new admin or manager (admin only)"""
#     if employee_data.employee_type not in ["admin", "manager"]:
#         raise HTTPException(
#             status_code=status.HTTP_400_BAD_REQUEST,
#             detail="Invalid employee type. Must be 'admin' or 'manager'"
#         )
    
#     # Hash password if provided
#     password_hash = None
#     if employee_data.password:
#         password_hash = Security.getPasswordHash(employee_data.password)
    
#     user_id = await create_employee(
#         db,
#         name=employee_data.name,
#         email=employee_data.email,
#         phone_no=employee_data.phone_no,
#         nid=employee_data.nid,
#         address=employee_data.address,
#         dob=employee_data.dob,
#         employee_type=employee_data.employee_type,
#         hired_by=current_user.sub,
#         password=password_hash
#     )
    
#     if not user_id:
#         raise HTTPException(
#             status_code=status.HTTP_400_BAD_REQUEST,
#             detail="Failed to create employee"
#         )
    
#     return CreateEmployeeResponse(
#         message=f"{employee_data.employee_type.title()} created successfully",
#         user_id=user_id,
#         employee_type = employee_data.employee_type
#     )

@router.post("/create/admin-manager", response_model=CreateEmployeeResponse)
async def create_admin_or_manager(
    employee_data: CreateEmployeeRequest,
    current_user: JwtPayload_Employee = Depends(admin_only),
    db: AsyncSession = Depends(get_db)
):
    """Create new admin or manager (admin only)"""
    if employee_data.employee_type not in ["admin", "manager"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid employee type. Must be 'admin' or 'manager'"
        )

    try:
        user_id = await create_employee(
            db,
            name=employee_data.name,
            email=employee_data.email,
            phone_no=employee_data.phone_no,
            nid=employee_data.nid,
            address=employee_data.address,
            dob=employee_data.dob,
            employee_type=employee_data.employee_type,
            hired_by=current_user.sub,
            password=employee_data.password  # Will be hashed in CRUD
        )

        if not user_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Failed to create employee"
            )

        return CreateEmployeeResponse(
            message=f"{employee_data.employee_type.title()} created successfully",
            user_id=user_id,
            employee_type=employee_data.employee_type
        )

    except ValueError as ve:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(ve)
        )



@router.post("/create/staff", response_model=CreateEmployeeResponse)
async def create_staff(
    employee_data: CreateEmployeeRequest,
    current_user: JwtPayload_Employee = Depends(admin_or_manager),
    db: AsyncSession = Depends(get_db)
):
    """Create new chef or waiter (admin/manager only)"""
    if employee_data.employee_type not in ["chef", "waiter"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid employee type. Must be 'chef' or 'waiter'"
        )
    
    # Hash password if provided
    password_hash = None
    if employee_data.password:
        password_hash = Security.getPasswordHash(employee_data.password)
    
    user_id = await create_employee(
        db,
        name=employee_data.name,
        email=employee_data.email,
        phone_no=employee_data.phone_no,
        nid=employee_data.nid,
        address=employee_data.address,
        dob=employee_data.dob,
        employee_type=employee_data.employee_type,
        hired_by=current_user.sub,
        password=password_hash
    )
    
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to create employee"
        )
    
    return CreateEmployeeResponse(
        message=f"{employee_data.employee_type.title()} created successfully",
        user_id=user_id,
        employee_type = employee_data.employee_type
    )

# ── Credential Management Endpoints ────────────────────────────────────

@router.put("/password", response_model=MessageResponse)
async def change_my_password(
    password_data: ChangePasswordRequest,
    current_user: JwtPayload_Employee = Depends(employees_only),
    db: AsyncSession = Depends(get_db)
):
    """Change current employee's password"""
    # Get current password hash from database
    current_hash = await get_current_password_hash(db, user_id=current_user.sub)
    
    if not current_hash:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No password found for this account"
        )
    
    # Verify old password
    if not Security.verifyPassword(password_data.old_password, current_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid old password"
        )
    
    # Hash new password
    new_hash = Security.getPasswordHash(password_data.new_password)
    
    # Update password
    success = await change_employee_password(
        db,
        user_id=current_user.sub,
        new_password_hash=new_hash
    )
    
    if not success:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to change password"
        )
    
    return MessageResponse(message="Password changed successfully")

@router.post("/oauth", response_model=MessageResponse)
async def add_oauth(
    oauth_data: AddOAuthRequest,
    current_user: JwtPayload_Employee = Depends(employees_only),
    db: AsyncSession = Depends(get_db)
):
    """Add or update OAuth credential using ID token verification"""
    try:
        success = await add_or_update_employee_oauth_credential(
            db,
            user_id=current_user.sub,
            id_token=oauth_data.id_token,  # Pass the ID token for verification
            provider=oauth_data.provider
        )
        
        if not success:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Failed to add/update OAuth credential"
            )
        
        return MessageResponse(message="OAuth credential updated successfully")
        
    except ValueError as ve:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(ve)
        )

