from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime

from app.db.database import get_db
from app.models.user import User, UserRole, AdminLog
from app.core.auth import get_current_admin, require_permission
from app.core.notifications import NotificationService

router = APIRouter(prefix="/admin/users", tags=["admin-users"])

@router.get("")
async def get_all_users(
    skip: int = 0,
    limit: int = 100,
    role: str = None,
    is_active: bool = None,
    current_admin: User = Depends(require_permission("manage_users")),
    db: Session = Depends(get_db)
):
    """Obtiene todos los usuarios del sistema"""
    query = db.query(User).filter(User.is_admin == False)
    
    if role:
        query = query.filter(User.role == role)
    
    if is_active is not None:
        query = query.filter(User.is_active == is_active)
    
    total = query.count()
    users = query.offset(skip).limit(limit).all()
    
    return {
        "total": total,
        "items": [
            {
                "id": u.id,
                "username": u.username,
                "email": u.email,
                "full_name": u.full_name,
                "role": u.role,
                "is_active": u.is_active,
                "is_verified": u.is_verified,
                "last_login": u.last_login,
                "created_at": u.created_at
            }
            for u in users
        ]
    }

@router.post("/{user_id}/block")
async def block_user(
    user_id: int,
    reason: str,
    current_admin: User = Depends(require_permission("manage_users")),
    db: Session = Depends(get_db)
):
    """Bloquea un usuario"""
    user = db.query(User).filter(User.id == user_id, User.is_admin == False).first()
    
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    user.is_active = False
    db.commit()
    
    # Log
    admin_log = AdminLog(
        admin_id=current_admin.id,
        action="block_user",
        entity_type="user",
        entity_id=user_id,
        details=f"Razón: {reason}"
    )
    db.add(admin_log)
    db.commit()
    
    # Notificar
    await NotificationService.send_email(
        to_email=user.email,
        subject="Tu Cuenta ha sido Bloqueada",
        html_content=f"<h2>Cuenta Bloqueada</h2><p>Tu cuenta ha sido bloqueada. Razón: {reason}</p>"
    )
    
    return {"message": "Usuario bloqueado"}

@router.post("/{user_id}/unblock")
async def unblock_user(
    user_id: int,
    current_admin: User = Depends(require_permission("manage_users")),
    db: Session = Depends(get_db)
):
    """Desbloquea un usuario"""
    user = db.query(User).filter(User.id == user_id, User.is_admin == False).first()
    
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    user.is_active = True
    db.commit()
    
    # Log
    admin_log = AdminLog(
        admin_id=current_admin.id,
        action="unblock_user",
        entity_type="user",
        entity_id=user_id,
        details="Usuario desbloqueado"
    )
    db.add(admin_log)
    db.commit()
    
    return {"message": "Usuario desbloqueado"}

@router.post("/{user_id}/verify")
async def verify_user(
    user_id: int,
    current_admin: User = Depends(require_permission("manage_users")),
    db: Session = Depends(get_db)
):
    """Verifica un usuario"""
    user = db.query(User).filter(User.id == user_id).first()
    
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    user.is_verified = True
    db.commit()
    
    # Log
    admin_log = AdminLog(
        admin_id=current_admin.id,
        action="verify_user",
        entity_type="user",
        entity_id=user_id,
        details="Usuario verificado"
    )
    db.add(admin_log)
    db.commit()
    
    return {"message": "Usuario verificado"}

@router.get("/{user_id}/activity")
async def get_user_activity(
    user_id: int,
    skip: int = 0,
    limit: int = 50,
    current_admin: User = Depends(require_permission("manage_users")),
    db: Session = Depends(get_db)
):
    """Obtiene historial de actividad de un usuario"""
    from app.models.rental import Rental
    
    rentals = db.query(Rental).filter(
        Rental.user_id == user_id
    ).order_by(Rental.created_at.desc()).offset(skip).limit(limit).all()
    
    return [
        {
            "id": r.id,
            "vehicle": f"{r.vehicle.brand} {r.vehicle.model}",
            "start_date": r.start_date,
            "end_date": r.end_date,
            "status": r.status,
            "total_amount": r.total_amount
        }
        for r in rentals
    ]
