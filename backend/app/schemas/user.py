from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
from app.models.user import UserRole, AdminLevel

class UserBase(BaseModel):
    email: EmailStr
    username: str
    full_name: str
    phone: str

class UserRegister(UserBase):
    password: str
    role: UserRole = UserRole.CUSTOMER

class AdminRegister(BaseModel):
    email: EmailStr
    username: str
    full_name: str
    phone: str
    password: str
    admin_level: AdminLevel = AdminLevel.ANALYST
    master_key: str  # Clave maestra para crear admins

class UserLogin(BaseModel):
    email: str
    password: str

class AdminLogin(BaseModel):
    email: str
    password: str
    admin_key: Optional[str] = None  # Verificación adicional

class UserResponse(UserBase):
    id: int
    role: UserRole
    is_active: bool
    is_verified: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

class AdminResponse(BaseModel):
    id: int
    email: str
    username: str
    full_name: str
    admin_level: AdminLevel
    is_active: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

class AdminTokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    admin: AdminResponse
    permissions: List[str]

class PermissionResponse(BaseModel):
    can_approve_companies: bool
    can_set_credit_limits: bool
    can_manage_disputes: bool
    can_view_analytics: bool
    can_manage_admins: bool
    can_view_all_rentals: bool
    can_manage_payments: bool
    can_view_gps_tracking: bool
