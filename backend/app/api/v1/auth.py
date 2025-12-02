from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from datetime import timedelta, datetime

from app.db.database import get_db
from app.models.user import User, UserRole, AdminLevel, AdminLog
from app.schemas.user import (
    UserRegister, UserLogin, UserResponse, TokenResponse,
    AdminRegister, AdminLogin, AdminTokenResponse, AdminResponse, PermissionResponse
)
from app.core.auth import (
    AuthService, get_current_user, get_current_admin, 
    verify_master_key, ADMIN_PERMISSIONS
)
from app.config import settings
from app.core.notifications import NotificationService, TemplateNotifications

router = APIRouter(prefix="/auth", tags=["auth"])

# ========== USUARIOS REGULARES ==========

@router.post("/register", response_model=UserResponse)
async def register(user_data: UserRegister, db: Session = Depends(get_db)):
    """Registra un nuevo usuario regular (Cliente, Propietario o Empresa)"""
    
    # Verificar si existe
    existing_user = db.query(User).filter(
        (User.email == user_data.email) | (User.username == user_data.username)
    ).first()
    
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El email o usuario ya está registrado"
        )
    
    # Crear nuevo usuario
    new_user = User(
        email=user_data.email,
        username=user_data.username,
        full_name=user_data.full_name,
        phone=user_data.phone,
        hashed_password=AuthService.hash_password(user_data.password),
        role=user_data.role,
        is_admin=False
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    # Enviar email de bienvenida
    await NotificationService.send_email(
        to_email=new_user.email,
        subject="Bienvenido a Vehicular",
        html_content=f"<h2>Hola {new_user.full_name}</h2><p>Bienvenido a nuestra plataforma</p>"
    )
    
    return new_user

@router.post("/login", response_model=TokenResponse)
async def login(
    credentials: UserLogin,
    request: Request,
    db: Session = Depends(get_db)
):
    """Login para usuarios regulares (Cliente, Propietario, Empresa)"""
    
    user = db.query(User).filter(User.email == credentials.email).first()
    
    if not user or user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenciales inválidas"
        )
    
    if not AuthService.verify_password(credentials.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenciales inválidas"
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Tu cuenta ha sido desactivada"
        )
    
    # Actualizar último login
    user.last_login = datetime.utcnow()
    db.commit()
    
    # Crear token
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = AuthService.create_access_token(
        data={"sub": user.id},
        expires_delta=access_token_expires,
        token_type="user"
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }

@router.get("/me", response_model=UserResponse)
async def get_me(current_user: User = Depends(get_current_user)):
    """Obtiene los datos del usuario autenticado"""
    return current_user

@router.post("/logout")
async def logout(current_user: User = Depends(get_current_user)):
    """Logout del usuario (opcional, ya que usamos tokens sin estado)"""
    return {"message": "Sesión cerrada exitosamente"}

# ========== ADMINISTRADOR GENERAL ==========

@router.post("/admin/register", response_model=AdminResponse)
async def register_admin(
    admin_data: AdminRegister,
    db: Session = Depends(get_db)
):
    """Registra un nuevo administrador (requiere clave maestra)"""
    
    # Verificar clave maestra
    if not verify_master_key(admin_data.master_key):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Clave maestra inválida"
        )
    
    # Verificar si existe
    existing_admin = db.query(User).filter(
        (User.email == admin_data.email) | (User.username == admin_data.username)
    ).first()
    
    if existing_admin:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El email o usuario ya está registrado"
        )
    
    # Crear nuevo admin
    new_admin = User(
        email=admin_data.email,
        username=admin_data.username,
        full_name=admin_data.full_name,
        phone=admin_data.phone,
        hashed_password=AuthService.hash_password(admin_data.password),
        role=UserRole.SUPER_ADMIN,
        is_admin=True,
        admin_level=admin_data.admin_level,
        is_verified=True
    )
    
    db.add(new_admin)
    db.commit()
    db.refresh(new_admin)
    
    # Registrar log
    admin_log = AdminLog(
        admin_id=new_admin.id,
        action="create_admin",
        entity_type="admin",
        entity_id=new_admin.id,
        details=f"Nuevo administrador creado: {new_admin.admin_level.value}"
    )
    db.add(admin_log)
    db.commit()
    
    return new_admin

@router.post("/admin/login", response_model=AdminTokenResponse)
async def admin_login(
    credentials: AdminLogin,
    request: Request,
    db: Session = Depends(get_db)
):
    """Login para administrador general del sistema"""
    
    admin = db.query(User).filter(
        User.email == credentials.email,
        User.is_admin == True
    ).first()
    
    if not admin:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenciales de administrador inválidas"
        )
    
    if not AuthService.verify_password(credentials.password, admin.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenciales de administrador inválidas"
        )
    
    if not admin.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cuenta de administrador desactivada"
        )
    
    # Registrar login en logs
    admin_log = AdminLog(
        admin_id=admin.id,
        action="admin_login",
        entity_type="admin",
        entity_id=admin.id,
        ip_address=request.client.host if request.client else None,
        user_agent=request.headers.get("user-agent", "")
    )
    db.add(admin_log)
    
    # Actualizar último login
    admin.last_login = datetime.utcnow()
    db.commit()
    
    # Obtener permisos
    admin_permissions = ADMIN_PERMISSIONS.get(admin.admin_level.value, [])
    
    # Crear token
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = AuthService.create_access_token(
        data={"sub": admin.id, "admin_level": admin.admin_level.value},
        expires_delta=access_token_expires,
        token_type="admin"
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "admin": AdminResponse.from_orm(admin),
        "permissions": admin_permissions
    }

@router.get("/admin/me", response_model=AdminResponse)
async def get_admin_me(current_admin: User = Depends(get_current_admin)):
    """Obtiene los datos del administrador autenticado"""
    return current_admin

@router.get("/admin/permissions", response_model=PermissionResponse)
async def get_admin_permissions(current_admin: User = Depends(get_current_admin)):
    """Obtiene los permisos del administrador actual"""
    admin_perms = ADMIN_PERMISSIONS.get(current_admin.admin_level.value, [])
    
    return {
        "can_approve_companies": "approve_companies" in admin_perms,
        "can_set_credit_limits": "set_credit_limits" in admin_perms,
        "can_manage_disputes": "manage_disputes" in admin_perms,
        "can_view_analytics": "view_analytics" in admin_perms,
        "can_manage_admins": "manage_admins" in admin_perms,
        "can_view_all_rentals": "view_all_rentals" in admin_perms,
        "can_manage_payments": "manage_payments" in admin_perms,
        "can_view_gps_tracking": "view_gps_tracking" in admin_perms
    }

@router.post("/admin/logout")
async def admin_logout(current_admin: User = Depends(get_current_admin), db: Session = Depends(get_db)):
    """Logout del administrador"""
    
    # Registrar logout en logs
    admin_log = AdminLog(
        admin_id=current_admin.id,
        action="admin_logout",
        entity_type="admin",
        entity_id=current_admin.id
    )
    db.add(admin_log)
    db.commit()
    
    return {"message": "Sesión de administrador cerrada"}
