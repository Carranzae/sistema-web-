from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.user import User, AdminLog
from app.core.auth import get_current_admin, require_permission
from app.utils.validators import ReniecValidator, SunatValidator, MTCValidator, FacialBiometrics

router = APIRouter(prefix="/admin/identity", tags=["admin-identity"])

@router.post("/validate-dni")
async def validate_dni(
    dni: str,
    current_admin: User = Depends(require_permission("approve_companies")),
    db: Session = Depends(get_db)
):
    """Valida un DNI contra RENIEC"""
    result = await ReniecValidator.validate_dni(dni)
    
    # Log
    admin_log = AdminLog(
        admin_id=current_admin.id,
        action="validate_dni",
        entity_type="identity",
        entity_id=0,
        details=f"Validación de DNI: {result.get('valid')}"
    )
    db.add(admin_log)
    db.commit()
    
    return result

@router.post("/validate-ruc")
async def validate_ruc(
    ruc: str,
    current_admin: User = Depends(require_permission("approve_companies")),
    db: Session = Depends(get_db)
):
    """Valida un RUC contra SUNAT"""
    result = await SunatValidator.validate_ruc(ruc)
    
    # Log
    admin_log = AdminLog(
        admin_id=current_admin.id,
        action="validate_ruc",
        entity_type="identity",
        entity_id=0,
        details=f"Validación de RUC: {result.get('valid')}"
    )
    db.add(admin_log)
    db.commit()
    
    return result

@router.post("/validate-license")
async def validate_license(
    dni: str,
    license_number: str,
    current_admin: User = Depends(require_permission("approve_companies")),
    db: Session = Depends(get_db)
):
    """Valida una licencia de conducir con MTC"""
    valid, status_msg = await MTCValidator.validate_license(dni, license_number)
    
    # Log
    admin_log = AdminLog(
        admin_id=current_admin.id,
        action="validate_license",
        entity_type="identity",
        entity_id=0,
        details=f"Validación de licencia: {status_msg}"
    )
    db.add(admin_log)
    db.commit()
    
    return {
        "valid": valid,
        "status": status_msg
    }

@router.post("/verify-facial-biometric")
async def verify_facial_biometric(
    selfie_url: str,
    dni_photo_url: str,
    current_admin: User = Depends(require_permission("approve_companies")),
    db: Session = Depends(get_db)
):
    """Verifica coincidencia entre selfie y DNI"""
    result = await FacialBiometrics.verify_selfie(selfie_url, dni_photo_url)
    
    # Log
    admin_log = AdminLog(
        admin_id=current_admin.id,
        action="verify_facial",
        entity_type="identity",
        entity_id=0,
        details=f"Verificación facial: {result.get('verified')}"
    )
    db.add(admin_log)
    db.commit()
    
    return result
