from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import Optional

from app.db.database import get_db
from app.models.user import User, AdminLog, AdminLevel
from app.core.auth import get_current_admin, require_admin_level

router = APIRouter(prefix="/admin/audit", tags=["admin-audit"])

@router.get("/logs")
async def get_audit_logs(
    skip: int = 0,
    limit: int = 100,
    admin_id: Optional[int] = None,
    action: Optional[str] = None,
    entity_type: Optional[str] = None,
    date_from: Optional[datetime] = None,
    date_to: Optional[datetime] = None,
    current_admin: User = Depends(require_admin_level(AdminLevel.SUPER_ADMIN)),
    db: Session = Depends(get_db)
):
    """Obtiene logs de auditoría con filtros avanzados"""
    query = db.query(AdminLog)
    
    if admin_id:
        query = query.filter(AdminLog.admin_id == admin_id)
    
    if action:
        query = query.filter(AdminLog.action == action)
    
    if entity_type:
        query = query.filter(AdminLog.entity_type == entity_type)
    
    if date_from:
        query = query.filter(AdminLog.created_at >= date_from)
    
    if date_to:
        query = query.filter(AdminLog.created_at <= date_to)
    
    total = query.count()
    logs = query.order_by(AdminLog.created_at.desc()).offset(skip).limit(limit).all()
    
    return {
        "total": total,
        "skip": skip,
        "limit": limit,
        "items": [
            {
                "id": log.id,
                "admin": log.user.full_name if log.user else "Unknown",
                "action": log.action,
                "entity_type": log.entity_type,
                "entity_id": log.entity_id,
                "details": log.details,
                "ip_address": log.ip_address,
                "created_at": log.created_at
            }
            for log in logs
        ]
    }

@router.get("/actions")
async def get_available_actions(
    current_admin: User = Depends(require_admin_level(AdminLevel.SUPER_ADMIN)),
    db: Session = Depends(get_db)
):
    """Obtiene lista de acciones registradas"""
    actions = db.query(AdminLog.action).distinct().all()
    return [a[0] for a in actions]

@router.get("/admin/{admin_id}/activity")
async def get_admin_activity(
    admin_id: int,
    days: int = 30,
    current_admin: User = Depends(require_admin_level(AdminLevel.SUPER_ADMIN)),
    db: Session = Depends(get_db)
):
    """Obtiene actividad de un admin específico"""
    date_from = datetime.utcnow() - timedelta(days=days)
    
    logs = db.query(AdminLog).filter(
        AdminLog.admin_id == admin_id,
        AdminLog.created_at >= date_from
    ).order_by(AdminLog.created_at.desc()).all()
    
    actions_count = {}
    for log in logs:
        if log.action not in actions_count:
            actions_count[log.action] = 0
        actions_count[log.action] += 1
    
    return {
        "admin_id": admin_id,
        "total_actions": len(logs),
        "period_days": days,
        "actions_breakdown": actions_count,
        "recent_actions": logs[:20]
    }

@router.get("/entity/{entity_type}/{entity_id}")
async def get_entity_audit_trail(
    entity_type: str,
    entity_id: int,
    current_admin: User = Depends(require_admin_level(AdminLevel.SUPER_ADMIN)),
    db: Session = Depends(get_db)
):
    """Obtiene historial completo de cambios en una entidad"""
    logs = db.query(AdminLog).filter(
        AdminLog.entity_type == entity_type,
        AdminLog.entity_id == entity_id
    ).order_by(AdminLog.created_at.desc()).all()
    
    return {
        "entity_type": entity_type,
        "entity_id": entity_id,
        "changes": [
            {
                "admin": log.user.full_name if log.user else "Unknown",
                "action": log.action,
                "details": log.details,
                "timestamp": log.created_at
            }
            for log in logs
        ]
    }

@router.get("/statistics")
async def get_audit_statistics(
    days: int = 30,
    current_admin: User = Depends(require_admin_level(AdminLevel.SUPER_ADMIN)),
    db: Session = Depends(get_db)
):
    """Obtiene estadísticas de auditoría"""
    date_from = datetime.utcnow() - timedelta(days=days)
    
    logs = db.query(AdminLog).filter(AdminLog.created_at >= date_from).all()
    
    actions = {}
    entity_types = {}
    admins = {}
    
    for log in logs:
        # Por acción
        if log.action not in actions:
            actions[log.action] = 0
        actions[log.action] += 1
        
        # Por tipo de entidad
        if log.entity_type not in entity_types:
            entity_types[log.entity_type] = 0
        entity_types[log.entity_type] += 1
        
        # Por admin
        admin_name = log.user.full_name if log.user else "Unknown"
        if admin_name not in admins:
            admins[admin_name] = 0
        admins[admin_name] += 1
    
    return {
        "period_days": days,
        "total_logs": len(logs),
        "actions": actions,
        "entity_types": entity_types,
        "admins": admins,
        "average_actions_per_day": len(logs) / days
    }

@router.post("/export")
async def export_audit_logs(
    date_from: datetime,
    date_to: datetime,
    format: str = "csv",  # csv or json
    current_admin: User = Depends(require_admin_level(AdminLevel.SUPER_ADMIN)),
    db: Session = Depends(get_db)
):
    """Exporta logs de auditoría"""
    logs = db.query(AdminLog).filter(
        AdminLog.created_at >= date_from,
        AdminLog.created_at <= date_to
    ).all()
    
    # TODO: Implementar exportación a CSV/JSON
    
    return {
        "message": "Exportación generada",
        "format": format,
        "logs_count": len(logs)
    }
