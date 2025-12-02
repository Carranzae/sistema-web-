from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import date, datetime
from typing import List

from app.db.database import get_db
from app.models.vehicle import Vehicle
from app.models.availability import VehicleAvailability
from app.core.auth import get_current_user
from app.models.user import User

router = APIRouter(prefix="/owner/availability", tags=["owner-availability"])

@router.get("/vehicle/{vehicle_id}")
async def get_vehicle_availability(
    vehicle_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Obtiene calendario de disponibilidad de un vehículo"""
    
    vehicle = db.query(Vehicle).filter(
        Vehicle.id == vehicle_id,
        Vehicle.owner_id == current_user.id
    ).first()
    
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehículo no encontrado")
    
    blocked_dates = db.query(VehicleAvailability).filter(
        VehicleAvailability.vehicle_id == vehicle_id
    ).all()
    
    return {
        "vehicle": {
            "id": vehicle.id,
            "plate": vehicle.plate,
            "brand": vehicle.brand
        },
        "blocked_dates": [
            {
                "id": b.id,
                "date": b.blocked_date.isoformat(),
                "reason": b.reason,
                "notes": b.notes
            }
            for b in blocked_dates
        ]
    }

@router.post("/vehicle/{vehicle_id}/block-dates")
async def block_dates(
    vehicle_id: int,
    dates: List[str],  # YYYY-MM-DD format
    reason: str,
    notes: str = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Bloquea fechas para un vehículo (mantenimiento, uso personal, etc)"""
    
    vehicle = db.query(Vehicle).filter(
        Vehicle.id == vehicle_id,
        Vehicle.owner_id == current_user.id
    ).first()
    
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehículo no encontrado")
    
    # Eliminar bloqueos anteriores para estas fechas
    for date_str in dates:
        db.query(VehicleAvailability).filter(
            VehicleAvailability.vehicle_id == vehicle_id,
            VehicleAvailability.blocked_date == datetime.strptime(date_str, "%Y-%m-%d").date()
        ).delete()
    
    # Crear nuevos bloqueos
    for date_str in dates:
        availability_block = VehicleAvailability(
            vehicle_id=vehicle_id,
            blocked_date=datetime.strptime(date_str, "%Y-%m-%d").date(),
            reason=reason,
            notes=notes
        )
        db.add(availability_block)
    
    db.commit()
    
    return {"message": f"{len(dates)} fechas bloqueadas"}

@router.delete("/block/{block_id}")
async def unblock_date(
    block_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Desbloquea una fecha"""
    
    block = db.query(VehicleAvailability).filter(
        VehicleAvailability.id == block_id
    ).first()
    
    if not block:
        raise HTTPException(status_code=404, detail="Bloqueo no encontrado")
    
    # Verificar propietario
    vehicle = block.vehicle
    if vehicle.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="No autorizado")
    
    db.delete(block)
    db.commit()
    
    return {"message": "Fecha desbloqueada"}

@router.get("/month/{vehicle_id}")
async def get_month_availability(
    vehicle_id: int,
    year: int,
    month: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Obtiene disponibilidad de un mes específico"""
    
    vehicle = db.query(Vehicle).filter(
        Vehicle.id == vehicle_id,
        Vehicle.owner_id == current_user.id
    ).first()
    
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehículo no encontrado")
    
    from datetime import datetime, date
    from calendar import monthcalendar
    
    # Obtener fechas bloqueadas del mes
    start_date = date(year, month, 1)
    from dateutil.relativedelta import relativedelta
    end_date = start_date + relativedelta(months=1) - relativedelta(days=1)
    
    blocked_dates = db.query(VehicleAvailability).filter(
        VehicleAvailability.vehicle_id == vehicle_id,
        VehicleAvailability.blocked_date >= start_date,
        VehicleAvailability.blocked_date <= end_date
    ).all()
    
    blocked_date_strs = [b.blocked_date.isoformat() for b in blocked_dates]
    
    return {
        "year": year,
        "month": month,
        "blocked_dates": blocked_date_strs,
        "calendar": monthcalendar(year, month)
    }
