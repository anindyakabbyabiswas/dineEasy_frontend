import uuid
import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

from jose import JWTError, jwt, ExpiredSignatureError
from datetime import datetime, timedelta,timezone
from fastapi import Request, Depends, HTTPException, status
from passlib.context import CryptContext
from typing import Optional, List, Dict, Union
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import ValidationError
from api.auth.schema import JwtPayload_Employee, JwtPayload_Customer

from google.auth.transport import requests
from google.oauth2 import id_token

security = HTTPBearer()
optional_bearer = HTTPBearer(auto_error=False)

# ─────────────────────────── SECURITY CLASS ─────────────────────────────

class Security:
    SECRET_KEY = os.getenv("SECRET_KEY")
    ALGORITHM = os.getenv("ALGORITHM")
    ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "15"))
    REFRESH_TOKEN_EXPIRE_DAYS = int(os.getenv("REFRESH_TOKEN_EXPIRE_DAYS", "1"))
    pwdContext = CryptContext(schemes=["bcrypt"], deprecated="auto")

    @classmethod
    def verifyPassword(cls, plainPassword: str, hashedPassword: str) -> bool:
        return cls.pwdContext.verify(plainPassword, hashedPassword)

    @classmethod
    def getPasswordHash(cls, password: str) -> str:
        return cls.pwdContext.hash(password)

    @classmethod
    def createAccessToken(cls, data: dict, expiresDelta: Optional[timedelta] = None) -> str:
        to_encode = data.copy()
        expire =  datetime.now(timezone.utc) + (expiresDelta or timedelta(minutes=cls.ACCESS_TOKEN_EXPIRE_MINUTES))
        
        # ADD UNIQUE JWT ID FOR BLACKLISTING
        jti = str(uuid.uuid4())
        to_encode.update({
            "exp": expire, 
            "token_type": "access",
            "jti": jti  # This is the key addition
        })
        return jwt.encode(to_encode, cls.SECRET_KEY, algorithm=cls.ALGORITHM)

    @classmethod
    def createRefreshToken(cls, data: dict, expires_delta: Optional[timedelta] = None) -> str:
        to_encode = data.copy()
        expire = datetime.now(timezone.utc) + (expires_delta or timedelta(days=cls.REFRESH_TOKEN_EXPIRE_DAYS))
        
        # ADD UNIQUE JWT ID FOR BLACKLISTING
        jti = str(uuid.uuid4())
        to_encode.update({
            "exp": expire, 
            "token_type": "refresh",
            "jti": jti  # This is the key addition
        })
        return jwt.encode(to_encode, cls.SECRET_KEY, algorithm=cls.ALGORITHM)

    @classmethod
    def decodeToken(cls, token: str) -> Dict:
        try:
            return jwt.decode(token, cls.SECRET_KEY, algorithms=[cls.ALGORITHM])
        except ExpiredSignatureError:
            raise HTTPException(status_code=401, detail="Token has expired", headers={"WWW-Authenticate": "Bearer"})
        except JWTError:
            raise HTTPException(status_code=401, detail="Invalid token", headers={"WWW-Authenticate": "Bearer"})

    @classmethod
    async def customTokenScheme(cls, credentials: HTTPAuthorizationCredentials = Depends(security)) -> str:
        if credentials.scheme.lower() != "bearer":
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication scheme",
                headers={"WWW-Authenticate": "Bearer"},
            )
        return credentials.credentials

# ─────────────────────────── DEPENDENCY CLASSES WITH BLACKLIST CHECK ──────────────────────────

from crud import auth as crud_auth
from core.database import get_session
from sqlalchemy.ext.asyncio import AsyncSession

class UserTypeChecker:
    def __init__(self, allowed_types: List[str]):
        self.allowed_types = allowed_types

    async def __call__(
        self, 
        token: str = Depends(Security.customTokenScheme),
        db: AsyncSession = Depends(get_session)  # Add database dependency
    ) -> Union[JwtPayload_Employee, JwtPayload_Customer]:
        """Validates token and checks blacklist"""
        
        # Decode and validate token
        try:
            payload_data = Security.decodeToken(token)
        except Exception:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired token"
            )

        # CHECK IF TOKEN IS REVOKED (BLACKLISTED)
        jti = payload_data.get("jti")
        if jti:
            is_revoked = await crud_auth.is_token_revoked(db, jti)
            if is_revoked:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Token has been revoked"
                )

        # Check user type
        user_type = payload_data.get("type")
        if user_type not in self.allowed_types:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied"
            )

        # Parse and return payload
        try:
            if user_type == "employee":
                return JwtPayload_Employee(**payload_data)
            elif user_type == "customer":
                return JwtPayload_Customer(**payload_data)
            else:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Invalid token type"
                )
        except ValidationError:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token payload"
            )

class EmployeeRoleChecker:
    def __init__(self, allowed_roles: List[str]):
        self.allowed_roles = allowed_roles
        self.employee_checker = UserTypeChecker(["employee"])

    async def __call__(
        self, 
        token: str = Depends(Security.customTokenScheme),
        db: AsyncSession = Depends(get_session)
    ) -> JwtPayload_Employee:
        # Use UserTypeChecker to validate employee type (includes blacklist check)
        user = await self.employee_checker(token, db)
        employee = user  # type: JwtPayload_Employee

        # Check if role is allowed
        if employee.role not in self.allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied"
            )

        return employee

# ─────────────────────────── HELPER FUNCTIONS ───────────────────────────

async def get_current_user_optional(request: Request) -> Optional[Union[JwtPayload_Employee, JwtPayload_Customer]]:
    """Simple token extraction from headers"""
    # Get Authorization header
    auth_header = request.headers.get("Authorization")
    if not auth_header:
        return None

    # Check if it's Bearer token
    if not auth_header.startswith("Bearer "):
        return None

    # Extract token
    token = auth_header[7:]  # Remove "Bearer " prefix
    if not token:
        return None

    try:
        # Decode token
        payload_data = Security.decodeToken(token)
        user_type = payload_data.get("type")

        if user_type == "employee":
            return JwtPayload_Employee(**payload_data)
        elif user_type == "customer":
            return JwtPayload_Customer(**payload_data)
        else:
            return None
    except Exception:
        return None

# ─────────────────────────── PRE-BUILT CHECKERS ────────────────────────

# User type checkers (base level)
employees_only = UserTypeChecker(["employee"])
customers_only = UserTypeChecker(["customer"])
any_authenticated_user = UserTypeChecker(["employee", "customer"])

# Employee role checkers
admin_only = EmployeeRoleChecker(["admin"])
manager_only = EmployeeRoleChecker(["manager"])
admin_or_manager = EmployeeRoleChecker(["admin", "manager"])

# Specific roles
chef_only = EmployeeRoleChecker(["chef"])
waiter_only = EmployeeRoleChecker(["waiter"])
kitchen_staff = EmployeeRoleChecker(["admin", "manager", "chef"])
service_staff = EmployeeRoleChecker(["admin", "manager", "waiter"])

# ─────────────────────────── UTILITY FUNCTIONS ─────────────────────────

def user_is_admin(user: Optional[Union[JwtPayload_Employee, JwtPayload_Customer]]) -> bool:
    """Check if user is admin/manager"""
    return (
        user is not None and
        hasattr(user, 'role') and
        user.role in ["admin", "manager"]
    )

def role_is(user: Union[JwtPayload_Employee, JwtPayload_Customer], allowed_roles: List[str]) -> bool:
    """Generic helper to check if user has one of the allowed roles."""
    if isinstance(user, JwtPayload_Customer):
        return False
    if isinstance(user, JwtPayload_Employee):
        return user.role in allowed_roles
    return False

# ─────────────────────────── GOOGLE OAUTH VERIFICATION ─────────────────────────
class GoogleOAuth:
    def __init__(self):
        self.client_id = os.getenv("GOOGLE_CLIENT_ID")
        if not self.client_id:
            raise ValueError("GOOGLE_CLIENT_ID environment variable is required")
    
    def verify_id_token(self, token: str) -> Dict:
        """Verify Google ID token and extract user information"""
        try:
            # Verify against Google's servers
            idinfo = id_token.verify_oauth2_token(
                token, requests.Request(), self.client_id
            )
            
            # Verify issuer
            if idinfo['iss'] not in ['accounts.google.com', 'https://accounts.google.com']:
                raise ValueError('Wrong issuer.')
            
            return {
                'google_id': idinfo['sub'],
                'email': idinfo['email'],
                'name': idinfo.get('name', ''),
                'picture': idinfo.get('picture', ''),
                'email_verified': idinfo.get('email_verified', False)
            }
            
        except ValueError as e:
            raise HTTPException(400, f"Invalid Google ID token: {str(e)}")
        except Exception as e:
            raise HTTPException(400, f"Token verification failed: {str(e)}")

google_oauth = GoogleOAuth()

# import uuid
# from jose import JWTError, jwt, ExpiredSignatureError
# from datetime import datetime, timedelta
# from fastapi import Request, Depends, HTTPException, status
# from passlib.context import CryptContext
# from typing import Optional, List, Dict, Union
# from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
# from pydantic import ValidationError

# from crud import auth as crud_auth
# from core.database import get_session
# from sqlalchemy.ext.asyncio import AsyncSession

# from api.auth.schema import JwtPayload_Employee, JwtPayload_Customer
# security = HTTPBearer()
# optional_bearer = HTTPBearer(auto_error=False)
# # ─────────────────────────── SECURITY CLASS ─────────────────────────────
# class Security:
#     SECRET_KEY = "super-secret"
#     ALGORITHM = "HS256"
#     ACCESS_TOKEN_EXPIRE_MINUTES = 15
#     REFRESH_TOKEN_EXPIRE_DAYS = 1
#     pwdContext = CryptContext(schemes=["bcrypt"], deprecated="auto")

#     @classmethod
#     def verifyPassword(cls, plainPassword: str, hashedPassword: str) -> bool:
#         return cls.pwdContext.verify(plainPassword, hashedPassword)

#     @classmethod
#     def getPasswordHash(cls, password: str) -> str:
#         return cls.pwdContext.hash(password)

#     @classmethod
#     def createAccessToken(cls, data: dict, expiresDelta: Optional[timedelta] = None) -> str:
#         to_encode = data.copy()
#         expire = datetime.utcnow() + (expiresDelta or timedelta(minutes=cls.ACCESS_TOKEN_EXPIRE_MINUTES))
        
#         # Add unique JWT ID for blacklisting
#         jti = str(uuid.uuid4())
#         to_encode.update({
#             "exp": expire, 
#             "token_type": "access",
#             "jti": jti  # Add this for revocation
#         })
#         return jwt.encode(to_encode, cls.SECRET_KEY, algorithm=cls.ALGORITHM)

#     @classmethod
#     def createRefreshToken(cls, data: dict, expires_delta: Optional[timedelta] = None) -> str:
#         to_encode = data.copy()
#         expire = datetime.utcnow() + (expires_delta or timedelta(days=cls.REFRESH_TOKEN_EXPIRE_DAYS))
        
#         # Add unique JWT ID for blacklisting
#         jti = str(uuid.uuid4())
#         to_encode.update({
#             "exp": expire, 
#             "token_type": "refresh",
#             "jti": jti  # Add this for revocation
#         })
#         return jwt.encode(to_encode, cls.SECRET_KEY, algorithm=cls.ALGORITHM)
#     @classmethod
#     def decodeToken(cls, token: str) -> Dict:
#         try:
#             return jwt.decode(token, cls.SECRET_KEY, algorithms=[cls.ALGORITHM])
#         except ExpiredSignatureError:
#             raise HTTPException(status_code=401, detail="Token has expired", headers={"WWW-Authenticate": "Bearer"})
#         except JWTError:
#             raise HTTPException(status_code=401, detail="Invalid token", headers={"WWW-Authenticate": "Bearer"})

#     @classmethod
#     async def customTokenScheme(cls, credentials: HTTPAuthorizationCredentials = Depends(security)) -> str:
#         if credentials.scheme.lower() != "bearer":
#             raise HTTPException(
#                 status_code=status.HTTP_401_UNAUTHORIZED,
#                 detail="Invalid authentication scheme",
#                 headers={"WWW-Authenticate": "Bearer"},
#             )
#         return credentials.credentials
    
# # ─────────────────────────── DEPENDENCY CLASSES ──────────────────────────

# class UserTypeChecker:
#     """ Dependency class to check user type from JWT token.
#     Ensures that the user type is in the allowed_types list.
#     Usage:
#     - employees_only = UserTypeChecker(["employee"])
#     - customers_only = UserTypeChecker(["customer"])  
#     - any_authenticated = UserTypeChecker(["employee", "customer"])
#     """
    
#     def __init__(self, allowed_types: List[str]):
#         self.allowed_types = allowed_types

#     def __call__(self, token: str = Depends(Security.customTokenScheme), db: AsyncSession = Depends(get_session)) -> Union[JwtPayload_Employee, JwtPayload_Customer]:
#         """
#         Validates token and checks if user type is in allowed_types.
#         Returns the actual JWT payload object.
#         """
#         # Decode and validate token
#         try:
#             payload_data = Security.decodeToken(token)
#         except Exception:
#             raise HTTPException(
#                 status_code=status.HTTP_401_UNAUTHORIZED,
#                 detail="Invalid or expired token"
#             )

#         # Check user type
#         user_type = payload_data.get("type")
#         if user_type not in self.allowed_types:
#             raise HTTPException(
#                 status_code=status.HTTP_403_FORBIDDEN,
#                 detail=f"Access denied"
#             )

#         # Parse and return payload
#         try:
#             if user_type == "employee":
#                 return JwtPayload_Employee(**payload_data)
#             elif user_type == "customer":
#                 return JwtPayload_Customer(**payload_data)
#             else:
#                 raise HTTPException(
#                     status_code=status.HTTP_401_UNAUTHORIZED,
#                     detail="Invalid token type"
#                 )
#         except ValidationError:
#             raise HTTPException(
#                 status_code=status.HTTP_401_UNAUTHORIZED,
#                 detail="Invalid token payload"
#             )
        
# class EmployeeRoleChecker:
#     """
#     Employee-specific role checker that builds on UserTypeChecker.
#     Automatically restricts to employee type and adds role validation.
    
#     Usage:
#     - admin_only = EmployeeRoleChecker(["admin"])
#     - admin_or_manager = EmployeeRoleChecker(["admin", "manager"])
#     - any_employee = EmployeeRoleChecker(["admin", "manager", "chef", "waiter"])
#     """
    
#     def __init__(self, allowed_roles: List[str]):
#         self.allowed_roles = allowed_roles
#         # Create base employee-only checker
#         self.employee_checker = UserTypeChecker(["employee"])

#     def __call__(self, token: str = Depends(Security.customTokenScheme)) -> JwtPayload_Employee:
#         """
#         Validates token, ensures employee type, and checks role permissions.
#         Returns JwtPayload_Employee object.
#         """
#         # Use UserTypeChecker to validate employee type
#         user = self.employee_checker(token)
        
#         # At this point we know it's a valid employee, so cast is safe
#         employee = user  # type: JwtPayload_Employee
        
#         # Check if role is allowed
#         if employee.role not in self.allowed_roles:
#             raise HTTPException(
#                 status_code=status.HTTP_403_FORBIDDEN,
#                 detail=f"Access denied."
#             )
#         return employee

# # ─────────────────────────── HELPER FUNCTIONS ───────────────────────────

# async def get_current_user_optional(request: Request) -> Optional[Union[JwtPayload_Employee, JwtPayload_Customer]]:
#     """Simple token extraction from headers"""
#     # Get Authorization header
#     auth_header = request.headers.get("Authorization")
#     if not auth_header:
#         return None

#     # Check if it's Bearer token
#     if not auth_header.startswith("Bearer "):
#         return None
    
#     # Extract token
#     token = auth_header[7:]  # Remove "Bearer " prefix
#     if not token:
#         return None
    
#     try:
#         # Decode token
#         payload_data = Security.decodeToken(token)
#         user_type = payload_data.get("type")
        
#         if user_type == "employee":
#             return JwtPayload_Employee(**payload_data)
#         elif user_type == "customer":
#             return JwtPayload_Customer(**payload_data)
#         else:
#             return None
#     except Exception:
#         return None

# # ─────────────────────────── PRE-BUILT CHECKERS ────────────────────────

# # User type checkers (base level)
# employees_only = UserTypeChecker(["employee"])
# customers_only = UserTypeChecker(["customer"])  
# any_authenticated_user = UserTypeChecker(["employee", "customer"])  # ← This replaces get_current_user()

# # Employee role checkers
# admin_only = EmployeeRoleChecker(["admin"])
# manager_only = EmployeeRoleChecker(["manager"])
# admin_or_manager = EmployeeRoleChecker(["admin", "manager"])

# # Specific roles (keep only if you need role-specific validation)
# chef_only = EmployeeRoleChecker(["chef"])
# waiter_only = EmployeeRoleChecker(["waiter"])
# kitchen_staff = EmployeeRoleChecker(["admin", "manager", "chef"])
# service_staff = EmployeeRoleChecker(["admin", "manager", "waiter"])

# # Remove this if you don't need role-specific validation for "any employee"
# # any_employee = EmployeeRoleChecker(["admin", "manager", "chef", "waiter"])

# # ─────────────────────────── UTILITY FUNCTIONS ─────────────────────────

# def user_is_admin(user: Optional[Union[JwtPayload_Employee, JwtPayload_Customer]]) -> bool:
#     """Check if user is admin/manager"""
#     return (
#         user is not None and
#         hasattr(user, 'role') and 
#         user.role in ["admin", "manager"]
#     )

# def role_is(user: Union[JwtPayload_Employee, JwtPayload_Customer], allowed_roles: List[str]) -> bool:
#     """
#     Generic helper to check if user has one of the allowed roles.
#     For customers, this always returns False since they don't have roles.
#     For employees, checks if their role is in allowed_roles.
#     """
#     if isinstance(user, JwtPayload_Customer):
#         return False
#     if isinstance(user, JwtPayload_Employee):
#         return user.role in allowed_roles
#     return False