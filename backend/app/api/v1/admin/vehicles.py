from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime

from app.db.database import get_db
from app.models.user import User, AdminLog
from app.models.vehicle import Vehicle, VehicleStatus
from app.models.rental import Rental, RentalStatus
from app.core.auth import get_current_admin, require_permission

router = APIRouter(prefix="/admin/vehicles", tags=["admin-vehicles"])

@router.get("")
async def get_all_vehicles(
    skip: int = 0,
    limit: int = 100,
    status_filter: str = None,
    owner_id: int = None,
    current_admin: User = Depends(require_permission("view_all_rentals")),
    db: Session = Depends(get_db)
):
    """Obtiene todos los vehículos del sistema"""
    query = db.query(Vehicle)
    
    if status_filter:
        query = query.filter(Vehicle.status == status_filter)
    
    if owner_id:
        query = query.filter(Vehicle.owner_id == owner_id)
    
    total = query.count()
    vehicles = query.offset(skip).limit(limit).all()
    
    return {
        "total": total,
        "skip": skip,
        "limit": limit,
        "items": [
            {
                "id": v.id,
                "plate": v.plate,
                "brand": v.brand,
                "model": v.model,
                "year": v.year,
                "owner": v.owner.user.full_name if v.owner else None,
                "status": v.status,
                "kilometers": v.kilometers,
                "base_price": v.base_price,
                "last_gps_update": v.last_gps_update,
                "active_rental": db.query(Rental).filter(
                    Rental.vehicle_id == v.id,
                    Rental.status == RentalStatus.ACTIVE
                ).first() is not None
            }
            for v in vehicles
        ]
    }

@router.get("/{vehicle_id}")
async def get_vehicle_detail(
    vehicle_id: int,
    current_admin: User = Depends(require_permission("view_all_rentals")),
    db: Session = Depends(get_db)
):
    """Obtiene detalles de un vehículo específico"""
    vehicle = db.query(Vehicle).filter(Vehicle.id == vehicle_id).first()
    
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehículo no encontrado")
    
    active_rental = db.query(Rental).filter(
        Rental.vehicle_id == vehicle_id,
        Rental.status == RentalStatus.ACTIVE
    ).first()
    
    return {
        "vehicle": {
            "id": vehicle.id,
            "plate": vehicle.plate,
            "vin": vehicle.vin,
            "brand": vehicle.brand,
            "model": vehicle.model,
            "year": vehicle.year,
            "status": vehicle.status,
            "kilometers": vehicle.kilometers,
            "fuel_type": vehicle.fuel_type,
            "base_price": vehicle.base_price,
            "geographic_restriction": vehicle.geographic_restriction,
            "apt_tourism": vehicle.apt_tourism,
            "apt_mining": vehicle.apt_mining,
            "apt_delivery": vehicle.apt_delivery,
            "owner": {
                "id": vehicle.owner.id,
                "name": vehicle.owner.user.full_name,
                "email": vehicle.owner.user.email
            }
        },
        "documents": {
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
        },
        "active_rental": {
            "id": active_rental.id,
            "driver": active_rental.driver_name,
            "start_date": active_rental.start_date,
            "end_date": active_rental.end_date,
            "location": f"{vehicle.last_latitude}, {vehicle.last_longitude}",
            "last_update": vehicle.last_gps_update
        } if active_rental else None
    }

@router.post("/{vehicle_id}/maintenance")
async def set_vehicle_maintenance(
    vehicle_id: int,
    reason: str,
    estimated_days: int,
    current_admin: User = Depends(require_permission("manage_vehicles")),
    db: Session = Depends(get_db)
):
    """Pone un vehículo en mantenimiento"""
    vehicle = db.query(Vehicle).filter(Vehicle.id == vehicle_id).first()
    
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehículo no encontrado")
    
    vehicle.status = VehicleStatus.MAINTENANCE
    db.commit()
    
    # Log
    admin_log = AdminLog(
        admin_id=current_admin.id,
        action="vehicle_maintenance",
        entity_type="vehicle",
        entity_id=vehicle_id,
        details=f"Razón: {reason}. Días estimados: {estimated_days}"
    )
    db.add(admin_log)
    db.commit()
    
    return {"message": "Vehículo en mantenimiento"}

@router.post("/{vehicle_id}/available")
async def set_vehicle_available(
    vehicle_id: int,
    current_admin: User = Depends(require_permission("manage_vehicles")),
    db: Session = Depends(get_db)
):
    """Marca un vehículo como disponible"""
    vehicle = db.query(Vehicle).filter(Vehicle.id == vehicle_id).first()
    
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehículo no encontrado")
    
    vehicle.status = VehicleStatus.AVAILABLE
    db.commit()
    
    # Log
    admin_log = AdminLog(
        admin_id=current_admin.id,
        action="vehicle_available",
        entity_type="vehicle",
        entity_id=vehicle_id,
        details="Vehículo marcado como disponible"
    )
    db.add(admin_log)
    db.commit()
    
    return {"message": "Vehículo disponible"}

@router.post("/{vehicle_id}/deactivate")
async def deactivate_vehicle(
    vehicle_id: int,
    reason: str,
    current_admin: User = Depends(require_permission("manage_vehicles")),
    db: Session = Depends(get_db)
):
    """Desactiva un vehículo"""
    vehicle = db.query(Vehicle).filter(Vehicle.id == vehicle_id).first()
    
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehículo no encontrado")
    
    vehicle.status = VehicleStatus.UNAVAILABLE
    vehicle.active = False
    db.commit()
    
    # Log
    admin_log = AdminLog(
        admin_id=current_admin.id,
        action="deactivate_vehicle",
        entity_type="vehicle",
        entity_id=vehicle_id,
        details=f"Razón: {reason}"
    )
    db.add(admin_log)
    db.commit()
    
    return {"message": "Vehículo desactivado"}

@router.get("/{vehicle_id}/history")
async def get_vehicle_history(
    vehicle_id: int,
    skip: int = 0,
    limit: int = 50,
    current_admin: User = Depends(require_permission("view_all_rentals")),
    db: Session = Depends(get_db)
):
    """Obtiene historial de alquileres de un vehículo"""
    rentals = db.query(Rental).filter(
        Rental.vehicle_id == vehicle_id
    ).order_by(Rental.created_at.desc()).offset(skip).limit(limit).all()
    
    total = db.query(Rental).filter(Rental.vehicle_id == vehicle_id).count()
    
    return {
        "total": total,
        "items": [
            {
                "id": r.id,
                "customer": r.user.full_name,
                "start_date": r.start_date,
                "end_date": r.end_date,
                "status": r.status,
                "total_amount": r.total_amount,
                "payment_status": r.payment_status
            }
            for r in rentals
        ]
    }
