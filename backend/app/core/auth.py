from datetime import datetime, timedelta
from typing import Optional, List
from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
import json

from app.config import settings
from app.models.user import User, UserRole, AdminLevel
from app.db.database import get_db
from sqlalchemy.orm import Session

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/v1/auth/login")
admin_oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/v1/admin/login")

# Constantes
ADMIN_MASTER_KEY = "MASTER_KEY_VEHICULAR_2024_CHANGE_IN_PRODUCTION"
ADMIN_PERMISSIONS = {
    "super_admin": [
        "approve_companies",
        "set_credit_limits",
        "manage_disputes",
        "view_analytics",
        "manage_admins",
        "view_all_rentals",
        "manage_payments",
        "view_gps_tracking",
        "manage_sinisters",
        "manage_users",
        "delete_content"
    ],
    "moderator": [
        "approve_companies",
        "set_credit_limits",
        "manage_disputes",
        "view_all_rentals",
        "manage_payments",
        "view_gps_tracking",
        "manage_sinisters"
    ],
    "analyst": [
        "view_analytics",
        "view_all_rentals",
        "view_gps_tracking"
    ]
}

class AuthService:
    @staticmethod
    def hash_password(password: str) -> str:
        return pwd_context.hash(password)
    
    @staticmethod
    def verify_password(plain_password: str, hashed_password: str) -> bool:
        return pwd_context.verify(plain_password, hashed_password)
    
    @staticmethod
    def create_access_token(
        data: dict,
        expires_delta: Optional[timedelta] = None,
        token_type: str = "user"
    ) -> str:
        to_encode = data.copy()
        to_encode["token_type"] = token_type
        
        if expires_delta:
            expire = datetime.utcnow() + expires_delta
        else:
            expire = datetime.utcnow() + timedelta(
                minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
            )
        
        to_encode.update({"exp": expire})
        encoded_jwt = jwt.encode(
            to_encode,
            settings.SECRET_KEY,
            algorithm=settings.ALGORITHM
        )
        return encoded_jwt
    
    @staticmethod
    def verify_token(token: str, expected_type: str = "user") -> dict:
        try:
            payload = jwt.decode(
                token,
                settings.SECRET_KEY,
                algorithms=[settings.ALGORITHM]
            )
            token_type = payload.get("token_type", "user")
            
            if token_type != expected_type:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Tipo de token inválido"
                )
            
            return payload
        except JWTError:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Token inválido o expirado"
            )

async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
) -> User:
    """Obtiene el usuario actual desde el token JWT (para usuarios regulares)"""
    payload = AuthService.verify_token(token, expected_type="user")
    user_id: int = payload.get("sub")
    
    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="No se pudo validar las credenciales"
        )
    
    user = db.query(User).filter(User.id == user_id).first()
    
    if user is None or user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Usuario no encontrado"
        )
    
    return user

async def get_current_admin(
    token: str = Depends(admin_oauth2_scheme),
    db: Session = Depends(get_db)
) -> User:
    """Obtiene el admin actual desde el token JWT"""
    payload = AuthService.verify_token(token, expected_type="admin")
    admin_id: int = payload.get("sub")
    
    if admin_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="No se pudo validar las credenciales del administrador"
        )
    
    admin = db.query(User).filter(
        User.id == admin_id,
        User.is_admin == True
    ).first()
    
    if admin is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Administrador no encontrado"
        )
    
    if not admin.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cuenta de administrador desactivada"
        )
    
    return admin

def require_role(*roles: UserRole):
    """Decorador para verificar rol del usuario regular"""
    async def role_checker(current_user: User = Depends(get_current_user)):
        if current_user.role not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="No tienes permiso para acceder a este recurso"
            )
        return current_user
    return role_checker

def require_admin_level(*levels: AdminLevel):
    """Decorador para verificar nivel de admin"""
    async def admin_level_checker(current_admin: User = Depends(get_current_admin)):
        if current_admin.admin_level not in levels:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Nivel de administrador insuficiente"
            )
        return current_admin
    return admin_level_checker

def require_permission(*permissions: str):
    """Decorador para verificar permisos específicos del admin"""
    async def permission_checker(current_admin: User = Depends(get_current_admin)):
        admin_perms = ADMIN_PERMISSIONS.get(current_admin.admin_level.value, [])
        
        for permission in permissions:
            if permission not in admin_perms:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=f"No tienes permiso: {permission}"
                )
        
        return current_admin
    return permission_checker

def verify_master_key(master_key: str) -> bool:
    """Verifica la clave maestra para crear admins"""
    return master_key == ADMIN_MASTER_KEY
