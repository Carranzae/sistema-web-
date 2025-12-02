from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import Column, String, Float, Boolean, DateTime, Integer
from sqlalchemy.orm import Session
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime

from app.db.database import get_db
from app.models.user import User, AdminLog
from app.core.auth import get_current_admin, require_admin_level
from app.models.user import AdminLevel

Base = declarative_base()

# Modelo de Configuración del Sistema
class SystemSetting(Base):
    __tablename__ = "system_settings"
    
    id = Column(Integer, primary_key=True, index=True)
    key = Column(String, unique=True, index=True)
    value = Column(String)
    description = Column(String, nullable=True)
    data_type = Column(String)  # string, float, boolean, json
    updated_by = Column(Integer, nullable=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

router = APIRouter(prefix="/admin/settings", tags=["admin-settings"])

# Configuraciones predefinidas
DEFAULT_SETTINGS = {
    "commission_rate": {"value": "0.15", "type": "float", "description": "Comisión de plataforma"},
    "deposit_percentage": {"value": "0.20", "type": "float", "description": "% del total como depósito"},
    "insurance_per_day": {"value": "50", "type": "float", "description": "Costo de seguro por día"},
    "max_rental_days": {"value": "365", "type": "integer", "description": "Máximo de días de alquiler"},
    "min_rental_days": {"value": "1", "type": "integer", "description": "Mínimo de días de alquiler"},
    "platform_maintenance_mode": {"value": "false", "type": "boolean", "description": "Modo mantenimiento"},
    "max_users_per_day": {"value": "10000", "type": "integer", "description": "Límite de usuarios/día"},
    "kyc_required": {"value": "true", "type": "boolean", "description": "KYC requerido"},
    "facial_verification_required": {"value": "true", "type": "boolean", "description": "Verificación facial"}
}

@router.get("")
async def get_all_settings(
    current_admin: User = Depends(require_admin_level(AdminLevel.SUPER_ADMIN)),
    db: Session = Depends(get_db)
):
    """Obtiene todas las configuraciones del sistema"""
    settings = db.query(SystemSetting).all()
    
    return {
        "settings": [
            {
                "key": s.key,
                "value": s.value,
                "type": s.data_type,
                "description": s.description,
                "updated_at": s.updated_at
            }
            for s in settings
        ]
    }

@router.get("/{setting_key}")
async def get_setting(
    setting_key: str,
    current_admin: User = Depends(require_admin_level(AdminLevel.SUPER_ADMIN)),
    db: Session = Depends(get_db)
):
    """Obtiene una configuración específica"""
    setting = db.query(SystemSetting).filter(SystemSetting.key == setting_key).first()
    
    if not setting:
        raise HTTPException(status_code=404, detail="Configuración no encontrada")
    
    return {
        "key": setting.key,
        "value": setting.value,
        "type": setting.data_type,
        "description": setting.description
    }

@router.post("/{setting_key}")
async def update_setting(
    setting_key: str,
    value: str,
    current_admin: User = Depends(require_admin_level(AdminLevel.SUPER_ADMIN)),
    db: Session = Depends(get_db)
):
    """Actualiza una configuración"""
    setting = db.query(SystemSetting).filter(SystemSetting.key == setting_key).first()
    
    if not setting:
        raise HTTPException(status_code=404, detail="Configuración no encontrada")
    
    old_value = setting.value
    setting.value = value
    setting.updated_by = current_admin.id
    setting.updated_at = datetime.utcnow()
    db.commit()
    
    # Log
    admin_log = AdminLog(
        admin_id=current_admin.id,
        action="update_setting",
        entity_type="system",
        entity_id=0,
        details=f"Configuración {setting_key} actualizada de '{old_value}' a '{value}'"
    )
    db.add(admin_log)
    db.commit()
    
    return {
        "message": "Configuración actualizada",
        "key": setting_key,
        "new_value": value
    }

@router.post("/init/default")
async def initialize_default_settings(
    current_admin: User = Depends(require_admin_level(AdminLevel.SUPER_ADMIN)),
    db: Session = Depends(get_db)
):
    """Inicializa configuraciones por defecto"""
    
    for key, config in DEFAULT_SETTINGS.items():
        existing = db.query(SystemSetting).filter(SystemSetting.key == key).first()
        
        if not existing:
            setting = SystemSetting(
                key=key,
                value=config["value"],
                data_type=config["type"],
                description=config["description"],
                updated_by=current_admin.id
            )
            db.add(setting)
    
    db.commit()
    
    return {"message": "Configuraciones por defecto inicializadas"}

@router.get("/email/templates")
async def get_email_templates(
    current_admin: User = Depends(require_admin_level(AdminLevel.SUPER_ADMIN)),
    db: Session = Depends(get_db)
):
    """Obtiene plantillas de email"""
    templates = {
        "welcome": "Bienvenida a Vehicular",
        "rental_confirmed": "Tu alquiler fue confirmado",
        "rental_completed": "Tu alquiler fue completado",
        "payment_received": "Pago recibido",
        "incident_reported": "Incidente reportado",
        "verification_required": "Se requiere verificación"
    }
    return templates

@router.post("/email/templates/{template_name}")
async def update_email_template(
    template_name: str,
    subject: str,
    body: str,
    current_admin: User = Depends(require_admin_level(AdminLevel.SUPER_ADMIN)),
    db: Session = Depends(get_db)
):
    """Actualiza una plantilla de email"""
    # TODO: Implementar actualización de plantillas
    return {"message": "Plantilla actualizada"}
