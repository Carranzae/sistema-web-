from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime
from typing import Optional

from app.db.database import get_db
from app.models.user import User, AdminLog
from app.models.rental import Incident, Rental
from app.core.auth import get_current_admin, require_permission
from app.core.notifications import NotificationService

router = APIRouter(prefix="/admin/incidents", tags=["admin-incidents"])

@router.get("")
async def get_all_incidents(
    skip: int = 0,
    limit: int = 100,
    status_filter: Optional[str] = None,
    incident_type: Optional[str] = None,
    current_admin: User = Depends(require_permission("manage_disputes")),
    db: Session = Depends(get_db)
):
    """Obtiene todos los incidentes"""
    query = db.query(Incident)
    
    if status_filter:
        query = query.filter(Incident.status == status_filter)
    
    if incident_type:
        query = query.filter(Incident.incident_type == incident_type)
    
    total = query.count()
    incidents = query.order_by(Incident.reported_at.desc()).offset(skip).limit(limit).all()
    
    return {
        "total": total,
        "items": [
            {
                "id": i.id,
                "rental_id": i.rental_id,
                "type": i.incident_type,
                "description": i.description,
                "status": i.status,
                "reported_at": i.reported_at
            }
            for i in incidents
        ]
    }

@router.get("/{incident_id}")
async def get_incident_detail(
    incident_id: int,
    current_admin: User = Depends(require_permission("manage_disputes")),
    db: Session = Depends(get_db)
):
    """Obtiene detalles de un incidente"""
    incident = db.query(Incident).filter(Incident.id == incident_id).first()
    
    if not incident:
        raise HTTPException(status_code=404, detail="Incidente no encontrado")
    
    rental = db.query(Rental).filter(Rental.id == incident.rental_id).first()
    
    return {
        "incident": {
            "id": incident.id,
            "type": incident.incident_type,
            "description": incident.description,
            "photos": incident.photos,
            "reported_at": incident.reported_at,
            "status": incident.status
        },
        "rental": {
            "id": rental.id,
            "customer": rental.user.full_name,
            "vehicle": f"{rental.vehicle.brand} {rental.vehicle.model}",
            "plate": rental.vehicle.plate,
            "start_date": rental.start_date,
            "end_date": rental.end_date,
            "total_amount": rental.total_amount
        }
    }

@router.post("/{incident_id}/assign")
async def assign_incident(
    incident_id: int,
    admin_id: int,
    current_admin: User = Depends(require_permission("manage_disputes")),
    db: Session = Depends(get_db)
):
    """Asigna un incidente a un admin"""
    incident = db.query(Incident).filter(Incident.id == incident_id).first()
    
    if not incident:
        raise HTTPException(status_code=404, detail="Incidente no encontrado")
    
    # TODO: Implementar sistema de asignación
    
    return {"message": "Incidente asignado"}

@router.post("/{incident_id}/resolve")
async def resolve_incident_detailed(
    incident_id: int,
    resolution: str,
    amount_to_refund: Optional[float] = None,
    deductible_charge: Optional[float] = None,
    current_admin: User = Depends(require_permission("manage_disputes")),
    db: Session = Depends(get_db)
):
    """Resuelve un incidente con detalles"""
    incident = db.query(Incident).filter(Incident.id == incident_id).first()
    
    if not incident:
        raise HTTPException(status_code=404, detail="Incidente no encontrado")
    
    incident.status = "resolved"
    db.commit()
    
    # Log
    admin_log = AdminLog(
        admin_id=current_admin.id,
        action="resolve_incident",
        entity_type="incident",
        entity_id=incident_id,
        details=f"Resolución: {resolution}. Reembolso: {amount_to_refund}. Deducible: {deductible_charge}"
    )
    db.add(admin_log)
    db.commit()
    
    # Notificar
    rental = db.query(Rental).filter(Rental.id == incident.rental_id).first()
    if rental:
        await NotificationService.send_email(
            to_email=rental.user.email,
            subject="Tu Incidente ha sido Resuelto",
            html_content=f"<h2>Incidente Resuelto</h2><p>Resolución: {resolution}</p>"
        )
    
    return {"message": "Incidente resuelto"}

@router.get("/statistics/summary")
async def get_incidents_statistics(
    current_admin: User = Depends(require_permission("manage_disputes")),
    db: Session = Depends(get_db)
):
    """Obtiene estadísticas de incidentes"""
    all_incidents = db.query(Incident).all()
    
    total = len(all_incidents)
    pending = len([i for i in all_incidents if i.status == "pending"])
    resolved = len([i for i in all_incidents if i.status == "resolved"])
    disputed = len([i for i in all_incidents if i.status == "disputed"])
    
    by_type = {
        "accident": len([i for i in all_incidents if i.incident_type == "accidente"]),
        "damage": len([i for i in all_incidents if i.incident_type == "daño"]),
        "fine": len([i for i in all_incidents if i.incident_type == "multa"])
    }
    
    return {
        "total": total,
        "pending": pending,
        "resolved": resolved,
        "disputed": disputed,
        "by_type": by_type
    }
