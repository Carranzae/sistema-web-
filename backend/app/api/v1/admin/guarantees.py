from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import Session
from datetime import datetime
from typing import Optional

from app.db.database import get_db
from app.models.user import User, AdminLog
from app.models.rental import Rental
from app.core.auth import get_current_admin, require_permission

router = APIRouter(prefix="/admin/guarantees", tags=["admin-guarantees"])

# Este módulo gestiona los depósitos en garantía/hold

@router.get("/active")
async def get_active_guarantees(
    skip: int = 0,
    limit: int = 100,
    current_admin: User = Depends(require_permission("manage_payments")),
    db: Session = Depends(get_db)
):
    """Obtiene depósitos en garantía activos"""
    active_rentals = db.query(Rental).filter(
        Rental.deposit_held == True,
        Rental.deposit_released == False
    ).offset(skip).limit(limit).all()
    
    total = db.query(Rental).filter(
        Rental.deposit_held == True,
        Rental.deposit_released == False
    ).count()
    
    return {
        "total": total,
        "items": [
            {
                "rental_id": r.id,
                "customer": r.user.full_name,
                "vehicle": f"{r.vehicle.brand} {r.vehicle.model}",
                "deposit_amount": r.deposit_amount,
                "held_since": r.checkin_at,
                "days_held": (datetime.utcnow() - r.checkin_at).days if r.checkin_at else 0
            }
            for r in active_rentals
        ]
    }

@router.post("/{rental_id}/release")
async def release_guarantee(
    rental_id: int,
    amount_to_charge: Optional[float] = None,
    current_admin: User = Depends(require_permission("manage_payments")),
    db: Session = Depends(get_db)
):
    """Libera un depósito en garantía"""
    rental = db.query(Rental).filter(Rental.id == rental_id).first()
    
    if not rental:
        raise HTTPException(status_code=404, detail="Alquiler no encontrado")
    
    rental.deposit_released = True
    
    if amount_to_charge:
        rental.deposit_amount -= amount_to_charge
    
    db.commit()
    
    # Log
    admin_log = AdminLog(
        admin_id=current_admin.id,
        action="release_guarantee",
        entity_type="rental",
        entity_id=rental_id,
        details=f"Depósito liberado. Cargo: {amount_to_charge}"
    )
    db.add(admin_log)
    db.commit()
    
    return {
        "message": "Depósito liberado",
        "remaining_amount": rental.deposit_amount
    }

@router.get("/statistics")
async def get_guarantees_statistics(
    current_admin: User = Depends(require_permission("manage_payments")),
    db: Session = Depends(get_db)
):
    """Obtiene estadísticas de depósitos en garantía"""
    active_holds = db.query(Rental).filter(
        Rental.deposit_held == True,
        Rental.deposit_released == False
    ).all()
    
    released = db.query(Rental).filter(
        Rental.deposit_released == True
    ).all()
    
    total_active = sum(r.deposit_amount for r in active_holds)
    total_released = sum(r.deposit_amount for r in released)
    
    return {
        "active_guarantees": len(active_holds),
        "total_active_amount": total_active,
        "released_guarantees": len(released),
        "total_released_amount": total_released
    }
