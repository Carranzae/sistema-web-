from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from datetime import datetime
from typing import Optional, List

from app.db.database import get_db
from app.models.user import User, AdminLevel, AdminLog
from app.models.company import OwnerProfile
from app.models.vehicle import Vehicle
from app.core.auth import get_current_admin, require_permission
from app.core.notifications import NotificationService

router = APIRouter(prefix="/admin/owners", tags=["admin-owners"])

class OwnerApprovalRequest(BaseModel):
    owner_id: int
    status: str  # approved, rejected
    reason: Optional[str] = None

@router.get("")
async def get_all_owners(
    skip: int = 0,
    limit: int = 100,
    status_filter: Optional[str] = None,
    current_admin: User = Depends(require_permission("approve_companies")),
    db: Session = Depends(get_db)
):
    """Obtiene lista de propietarios con filtros"""
    query = db.query(OwnerProfile).join(User).filter(User.role == "owner")
    
    total = query.count()
    owners = query.offset(skip).limit(limit).all()
    
    return {
        "total": total,
        "skip": skip,
        "limit": limit,
        "items": [
            {
                "id": owner.id,
                "user_id": owner.user_id,
                "name": owner.user.full_name,
                "email": owner.user.email,
                "phone": owner.user.phone,
                "ruc_or_dni": owner.ruc_or_dni,
                "is_company": owner.is_company,
                "vehicles_count": len(owner.vehicles),
                "created_at": owner.created_at,
                "verified": owner.user.is_verified
            }
            for owner in owners
        ]
    }

@router.get("/{owner_id}")
async def get_owner_detail(
    owner_id: int,
    current_admin: User = Depends(require_permission("approve_companies")),
    db: Session = Depends(get_db)
):
    """Obtiene detalles completos de un propietario"""
    owner = db.query(OwnerProfile).filter(OwnerProfile.id == owner_id).first()
    
    if not owner:
        raise HTTPException(status_code=404, detail="Propietario no encontrado")
    
    vehicles = db.query(Vehicle).filter(Vehicle.owner_id == owner_id).all()
    
    return {
        "owner": {
            "id": owner.id,
            "name": owner.user.full_name,
            "email": owner.user.email,
            "phone": owner.user.phone,
            "ruc_or_dni": owner.ruc_or_dni,
            "is_company": owner.is_company,
            "address": owner.address,
            "city": owner.city,
            "verified": owner.user.is_verified,
            "created_at": owner.created_at
        },
        "vehicles": [
            {
                "id": v.id,
                "plate": v.plate,
                "brand": v.brand,
                "model": v.model,
                "status": v.status,
                "documents_complete": bool(v.soat and v.title_card and v.tech_review)
            }
            for v in vehicles
        ],
        "documents": {
            "soat": owner.user.owner_profile.vehicles[0].soat if owner.vehicles else None,
            "title_card": owner.user.owner_profile.vehicles[0].title_card if owner.vehicles else None,
            "tech_review": owner.user.owner_profile.vehicles[0].tech_review if owner.vehicles else None
        }
    }

@router.post("/{owner_id}/verify")
async def verify_owner(
    owner_id: int,
    current_admin: User = Depends(require_permission("approve_companies")),
    db: Session = Depends(get_db)
):
    """Verifica/aprueba a un propietario"""
    owner = db.query(OwnerProfile).filter(OwnerProfile.id == owner_id).first()
    
    if not owner:
        raise HTTPException(status_code=404, detail="Propietario no encontrado")
    
    owner.user.is_verified = True
    db.commit()
    
    # Log
    admin_log = AdminLog(
        admin_id=current_admin.id,
        action="verify_owner",
        entity_type="owner",
        entity_id=owner_id,
        details=f"Propietario {owner.user.full_name} verificado"
    )
    db.add(admin_log)
    db.commit()
    
    # Notificar
    await NotificationService.send_email(
        to_email=owner.user.email,
        subject="¡Tu cuenta ha sido verificada!",
        html_content=f"<h2>Bienvenido {owner.user.full_name}</h2><p>Tu cuenta como propietario ha sido verificada exitosamente.</p>"
    )
    
    return {"message": "Propietario verificado"}

@router.post("/{owner_id}/reject")
async def reject_owner(
    owner_id: int,
    reason: str,
    current_admin: User = Depends(require_permission("approve_companies")),
    db: Session = Depends(get_db)
):
    """Rechaza/desactiva a un propietario"""
    owner = db.query(OwnerProfile).filter(OwnerProfile.id == owner_id).first()
    
    if not owner:
        raise HTTPException(status_code=404, detail="Propietario no encontrado")
    
    owner.user.is_active = False
    db.commit()
    
    # Log
    admin_log = AdminLog(
        admin_id=current_admin.id,
        action="reject_owner",
        entity_type="owner",
        entity_id=owner_id,
        details=f"Motivo: {reason}"
    )
    db.add(admin_log)
    db.commit()
    
    # Notificar
    await NotificationService.send_email(
        to_email=owner.user.email,
        subject="Solicitud Rechazada",
        html_content=f"<h2>Solicitud Rechazada</h2><p>Razón: {reason}</p>"
    )
    
    return {"message": "Propietario rechazado"}

@router.post("/{owner_id}/suspend")
async def suspend_owner(
    owner_id: int,
    reason: str,
    duration_days: int,
    current_admin: User = Depends(require_permission("manage_users")),
    db: Session = Depends(get_db)
):
    """Suspende temporalmente a un propietario"""
    owner = db.query(OwnerProfile).filter(OwnerProfile.id == owner_id).first()
    
    if not owner:
        raise HTTPException(status_code=404, detail="Propietario no encontrado")
    
    # TODO: Implementar lógica de suspensión temporal
    
    return {"message": "Propietario suspendido"}

@router.get("/{owner_id}/documents")
async def get_owner_documents(
    owner_id: int,
    current_admin: User = Depends(require_permission("approve_companies")),
    db: Session = Depends(get_db)
):
    """Obtiene documentos del propietario"""
    owner = db.query(OwnerProfile).filter(OwnerProfile.id == owner_id).first()
    
    if not owner:
        raise HTTPException(status_code=404, detail="Propietario no encontrado")
    
    vehicles = db.query(Vehicle).filter(Vehicle.owner_id == owner_id).all()
    
    documents = []
    for vehicle in vehicles:
        documents.append({
            "vehicle_id": vehicle.id,
            "plate": vehicle.plate,
            "soat": {
                "url": vehicle.soat,
                "expiry": vehicle.soat_expiry,
                "days_until_expiry": (vehicle.soat_expiry - datetime.utcnow()).days if vehicle.soat_expiry else None,
                "status": "valid" if vehicle.soat_expiry > datetime.utcnow() else "expired"
            },
            "title_card": {
                "url": vehicle.title_card,
                "status": "uploaded" if vehicle.title_card else "pending"
            },
            "tech_review": {
                "url": vehicle.tech_review,
                "expiry": vehicle.tech_review_expiry,
                "days_until_expiry": (vehicle.tech_review_expiry - datetime.utcnow()).days if vehicle.tech_review_expiry else None,
                "status": "valid" if vehicle.tech_review_expiry > datetime.utcnow() else "expired"
            }
        })
    
    return documents
