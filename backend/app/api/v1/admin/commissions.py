from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import Column, String, Integer, Float, DateTime, ForeignKey
from sqlalchemy.orm import Session, relationship
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime
from typing import Optional

from app.db.database import get_db
from app.models.user import User, AdminLog
from app.models.rental import Rental
from app.core.auth import get_current_admin, require_permission

Base = declarative_base()

# Modelo de Comisiones
class Commission(Base):
    __tablename__ = "commissions"
    
    id = Column(Integer, primary_key=True, index=True)
    rental_id = Column(Integer, ForeignKey("rentals.id"))
    owner_id = Column(Integer, ForeignKey("owner_profiles.id"))
    platform_commission = Column(Float)  # Lo que cobra la plataforma
    owner_earnings = Column(Float)  # Lo que gana el propietario
    commission_rate = Column(Float)  # Porcentaje (ej: 0.15 = 15%)
    status = Column(String, default="pending")  # pending, paid, hold
    payment_date = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    rental = relationship("Rental")

router = APIRouter(prefix="/admin/commissions", tags=["admin-commissions"])

@router.get("")
async def get_commissions(
    skip: int = 0,
    limit: int = 100,
    status_filter: Optional[str] = None,
    current_admin: User = Depends(require_permission("manage_payments")),
    db: Session = Depends(get_db)
):
    """Obtiene todas las comisiones"""
    query = db.query(Commission)
    
    if status_filter:
        query = query.filter(Commission.status == status_filter)
    
    total = query.count()
    commissions = query.order_by(Commission.created_at.desc()).offset(skip).limit(limit).all()
    
    return {
        "total": total,
        "items": [
            {
                "id": c.id,
                "rental_id": c.rental_id,
                "platform_commission": c.platform_commission,
                "owner_earnings": c.owner_earnings,
                "commission_rate": c.commission_rate,
                "status": c.status,
                "payment_date": c.payment_date,
                "created_at": c.created_at
            }
            for c in commissions
        ]
    }

@router.post("/settings/rate")
async def set_commission_rate(
    rate: float,
    current_admin: User = Depends(require_permission("manage_payments")),
    db: Session = Depends(get_db)
):
    """Establece el porcentaje de comisión de la plataforma"""
    if rate < 0 or rate > 1:
        raise HTTPException(status_code=400, detail="Comisión debe estar entre 0 y 1")
    
    # TODO: Guardar en configuración del sistema
    
    # Log
    admin_log = AdminLog(
        admin_id=current_admin.id,
        action="set_commission_rate",
        entity_type="system",
        entity_id=0,
        details=f"Comisión establecida en: {rate * 100}%"
    )
    db.add(admin_log)
    db.commit()
    
    return {"message": "Comisión actualizada", "rate": rate}

@router.get("/pending-payment")
async def get_pending_commission_payments(
    current_admin: User = Depends(require_permission("manage_payments")),
    db: Session = Depends(get_db)
):
    """Obtiene comisiones pendientes de pago"""
    pending = db.query(Commission).filter(
        Commission.status == "pending"
    ).all()
    
    total_amount = sum(c.platform_commission for c in pending)
    
    return {
        "total_pending": len(pending),
        "total_amount": total_amount,
        "items": pending
    }

@router.post("/{commission_id}/pay")
async def pay_commission(
    commission_id: int,
    current_admin: User = Depends(require_permission("manage_payments")),
    db: Session = Depends(get_db)
):
    """Marca una comisión como pagada"""
    commission = db.query(Commission).filter(Commission.id == commission_id).first()
    
    if not commission:
        raise HTTPException(status_code=404, detail="Comisión no encontrada")
    
    commission.status = "paid"
    commission.payment_date = datetime.utcnow()
    db.commit()
    
    # Log
    admin_log = AdminLog(
        admin_id=current_admin.id,
        action="pay_commission",
        entity_type="commission",
        entity_id=commission_id,
        details=f"Comisión de S/ {commission.platform_commission} pagada"
    )
    db.add(admin_log)
    db.commit()
    
    return {"message": "Comisión pagada"}

@router.get("/statistics")
async def get_commission_statistics(
    current_admin: User = Depends(require_permission("view_analytics")),
    db: Session = Depends(get_db)
):
    """Obtiene estadísticas de comisiones"""
    all_commissions = db.query(Commission).all()
    
    total_platform = sum(c.platform_commission for c in all_commissions)
    total_owner_earnings = sum(c.owner_earnings for c in all_commissions)
    paid = sum(c.platform_commission for c in all_commissions if c.status == "paid")
    pending = sum(c.platform_commission for c in all_commissions if c.status == "pending")
    
    return {
        "total_platform_revenue": total_platform,
        "total_owner_earnings": total_owner_earnings,
        "paid_commissions": paid,
        "pending_commissions": pending,
        "transactions_count": len(all_commissions)
    }
