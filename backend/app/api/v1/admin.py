from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime

from app.db.database import get_db
from app.models.user import User, UserRole, AdminLevel, AdminLog
from app.models.company import Company, CompanyStatus
from app.models.rental import Rental, RentalStatus
from app.core.auth import (
    get_current_admin, require_admin_level, require_permission,
    ADMIN_PERMISSIONS
)
from app.schemas.user import AdminResponse
from app.core.notifications import NotificationService

router = APIRouter(prefix="/admin", tags=["admin"])

# ========== GESTIÓN DE EMPRESAS ==========

@router.get("/companies/pending")
async def get_pending_companies(
    current_admin: User = Depends(require_permission("approve_companies")),
    db: Session = Depends(get_db)
):
    """Obtiene empresas pendientes de verificación"""
    pending = db.query(Company).filter(
        Company.status == CompanyStatus.PENDING_VERIFICATION
    ).all()
    return pending

@router.post("/companies/{company_id}/approve")
async def approve_company(
    company_id: int,
    credit_limit: float = None,
    current_admin: User = Depends(require_permission("approve_companies")),
    db: Session = Depends(get_db)
):
    """Aprueba una empresa para usar la plataforma"""
    company = db.query(Company).filter(Company.id == company_id).first()
    
    if not company:
        raise HTTPException(status_code=404, detail="Empresa no encontrada")
    
    company.status = CompanyStatus.VERIFIED
    company.verified_by_admin = True
    company.verification_date = datetime.utcnow()
    
    if credit_limit:
        company.credit_limit = credit_limit
        company.credit_available = credit_limit
    
    db.commit()
    
    # Registrar en logs
    admin_log = AdminLog(
        admin_id=current_admin.id,
        action="approve_company",
        entity_type="company",
        entity_id=company_id,
        details=f"Empresa {company.business_name} aprobada. Límite crédito: {credit_limit}"
    )
    db.add(admin_log)
    db.commit()
    
    # Notificar
    await NotificationService.send_email(
        to_email=company.admin_user.email,
        subject="¡Tu Empresa ha sido Aprobada!",
        html_content=f"<h2>Bienvenida {company.business_name}</h2><p>Tu empresa ha sido aprobada en la plataforma.</p>"
    )
    
    return {"message": "Empresa aprobada", "company_id": company_id}

@router.post("/companies/{company_id}/reject")
async def reject_company(
    company_id: int,
    reason: str,
    current_admin: User = Depends(require_permission("approve_companies")),
    db: Session = Depends(get_db)
):
    """Rechaza una empresa"""
    company = db.query(Company).filter(Company.id == company_id).first()
    
    if not company:
        raise HTTPException(status_code=404, detail="Empresa no encontrada")
    
    company.status = CompanyStatus.REJECTED
    db.commit()
    
    # Registrar en logs
    admin_log = AdminLog(
        admin_id=current_admin.id,
        action="reject_company",
        entity_type="company",
        entity_id=company_id,
        details=f"Motivo: {reason}"
    )
    db.add(admin_log)
    db.commit()
    
    # Notificar
    await NotificationService.send_email(
        to_email=company.admin_user.email,
        subject="Estado de tu Solicitud",
        html_content=f"<h2>Solicitud Rechazada</h2><p>Razón: {reason}</p>"
    )
    
    return {"message": "Empresa rechazada"}

# ========== GESTIÓN DE CRÉDITO ==========

@router.post("/companies/{company_id}/credit-limit")
async def set_credit_limit(
    company_id: int,
    limit: float,
    current_admin: User = Depends(require_permission("set_credit_limits")),
    db: Session = Depends(get_db)
):
    """Establece línea de crédito para una empresa"""
    company = db.query(Company).filter(Company.id == company_id).first()
    
    if not company:
        raise HTTPException(status_code=404, detail="Empresa no encontrada")
    
    company.credit_limit = limit
    company.credit_available = limit
    db.commit()
    
    # Registrar en logs
    admin_log = AdminLog(
        admin_id=current_admin.id,
        action="set_credit_limit",
        entity_type="company",
        entity_id=company_id,
        details=f"Límite de crédito establecido en: S/ {limit}"
    )
    db.add(admin_log)
    db.commit()
    
    return {"message": "Línea de crédito establecida", "limit": limit}

# ========== MONITOREO DE ALQUILERES ==========

@router.get("/rentals/active")
async def get_active_rentals(
    current_admin: User = Depends(require_permission("view_all_rentals")),
    db: Session = Depends(get_db)
):
    """Vista de todos los alquileres activos (ojo de dios)"""
    active_rentals = db.query(Rental).filter(
        Rental.status == RentalStatus.ACTIVE
    ).all()
    
    return active_rentals

@router.get("/rentals/all")
async def get_all_rentals(
    skip: int = 0,
    limit: int = 100,
    status: str = None,
    current_admin: User = Depends(require_permission("view_all_rentals")),
    db: Session = Depends(get_db)
):
    """Obtiene todos los alquileres con filtros"""
    query = db.query(Rental)
    
    if status:
        query = query.filter(Rental.status == status)
    
    total = query.count()
    rentals = query.offset(skip).limit(limit).all()
    
    return {
        "total": total,
        "skip": skip,
        "limit": limit,
        "items": rentals
    }

# ========== GESTIÓN DE SINIESTROS ==========

@router.get("/incidents/pending")
async def get_pending_incidents(
    current_admin: User = Depends(require_permission("manage_disputes")),
    db: Session = Depends(get_db)
):
    """Obtiene incidentes pendientes de resolver"""
    from app.models.rental import Incident
    
    pending = db.query(Incident).filter(
        Incident.status == "pending"
    ).all()
    
    return pending

@router.post("/incidents/{incident_id}/resolve")
async def resolve_incident(
    incident_id: int,
    resolution: str,
    amount_to_refund: float = None,
    current_admin: User = Depends(require_permission("manage_disputes")),
    db: Session = Depends(get_db)
):
    """Resuelve un incidente"""
    from app.models.rental import Incident
    
    incident = db.query(Incident).filter(Incident.id == incident_id).first()
    
    if not incident:
        raise HTTPException(status_code=404, detail="Incidente no encontrado")
    
    incident.status = "resolved"
    db.commit()
    
    # Registrar en logs
    admin_log = AdminLog(
        admin_id=current_admin.id,
        action="resolve_incident",
        entity_type="incident",
        entity_id=incident_id,
        details=f"Resolución: {resolution}. Reembolso: {amount_to_refund}"
    )
    db.add(admin_log)
    db.commit()
    
    return {"message": "Incidente resuelto"}

# ========== ANÁLISIS Y REPORTES ==========

@router.get("/analytics/dashboard")
async def get_analytics_dashboard(
    current_admin: User = Depends(require_permission("view_analytics")),
    db: Session = Depends(get_db)
):
    """Obtiene datos para dashboard de analytics"""
    
    total_users = db.query(User).filter(User.is_admin == False).count()
    total_rentals = db.query(Rental).count()
    active_rentals = db.query(Rental).filter(Rental.status == RentalStatus.ACTIVE).count()
    total_companies = db.query(Company).count()
    verified_companies = db.query(Company).filter(Company.status == CompanyStatus.VERIFIED).count()
    
    return {
        "total_users": total_users,
        "total_rentals": total_rentals,
        "active_rentals": active_rentals,
        "total_companies": total_companies,
        "verified_companies": verified_companies
    }

# ========== GPS TRACKING ==========

@router.get("/gps/tracking")
async def get_gps_tracking(
    current_admin: User = Depends(require_permission("view_gps_tracking")),
    db: Session = Depends(get_db)
):
    """Vista en tiempo real de todos los vehículos en alquiler"""
    from app.models.vehicle import Vehicle
    
    active_vehicles = db.query(Vehicle).filter(
        Vehicle.status == "in_rental"
    ).all()
    
    tracking_data = []
    for vehicle in active_vehicles:
        tracking_data.append({
            "vehicle_id": vehicle.id,
            "plate": vehicle.plate,
            "brand": vehicle.brand,
            "model": vehicle.model,
            "latitude": vehicle.last_latitude,
            "longitude": vehicle.last_longitude,
            "last_update": vehicle.last_gps_update,
            "active_rental_id": db.query(Rental).filter(
                Rental.vehicle_id == vehicle.id,
                Rental.status == RentalStatus.ACTIVE
            ).first().id if db.query(Rental).filter(
                Rental.vehicle_id == vehicle.id,
                Rental.status == RentalStatus.ACTIVE
            ).first() else None
        })
    
    return tracking_data

# ========== GESTIÓN DE ADMINS ==========

@router.get("/admins/all")
async def get_all_admins(
    current_admin: User = Depends(require_admin_level(AdminLevel.SUPER_ADMIN)),
    db: Session = Depends(get_db)
):
    """Obtiene todos los administradores (solo super admin)"""
    admins = db.query(User).filter(User.is_admin == True).all()
    return admins

@router.post("/admins/{admin_id}/deactivate")
async def deactivate_admin(
    admin_id: int,
    current_admin: User = Depends(require_admin_level(AdminLevel.SUPER_ADMIN)),
    db: Session = Depends(get_db)
):
    """Desactiva un administrador"""
    admin = db.query(User).filter(User.id == admin_id, User.is_admin == True).first()
    
    if not admin:
        raise HTTPException(status_code=404, detail="Administrador no encontrado")
    
    admin.is_active = False
    db.commit()
    
    # Registrar en logs
    admin_log = AdminLog(
        admin_id=current_admin.id,
        action="deactivate_admin",
        entity_type="admin",
        entity_id=admin_id,
        details=f"Admin {admin.username} desactivado"
    )
    db.add(admin_log)
    db.commit()
    
    return {"message": "Administrador desactivado"}

# ========== LOGS Y AUDITORÍA ==========

@router.get("/logs/audit")
async def get_audit_logs(
    skip: int = 0,
    limit: int = 100,
    current_admin: User = Depends(require_admin_level(AdminLevel.SUPER_ADMIN)),
    db: Session = Depends(get_db)
):
    """Obtiene logs de auditoría de todas las acciones del sistema"""
    total = db.query(AdminLog).count()
    logs = db.query(AdminLog).order_by(AdminLog.created_at.desc()).offset(skip).limit(limit).all()
    
    return {
        "total": total,
        "skip": skip,
        "limit": limit,
        "items": logs
    }
