from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime
from typing import Optional

from app.db.database import get_db
from app.models.user import User, AdminLog
from app.models.rental import Rental
from app.models.payment import Payment, PaymentStatus
from app.core.auth import get_current_admin, require_permission
from app.core.payments import PaymentService
from app.core.notifications import NotificationService

router = APIRouter(prefix="/admin/payments", tags=["admin-payments"])

@router.get("")
async def get_all_payments(
    skip: int = 0,
    limit: int = 100,
    status_filter: Optional[str] = None,
    date_from: Optional[datetime] = None,
    date_to: Optional[datetime] = None,
    current_admin: User = Depends(require_permission("manage_payments")),
    db: Session = Depends(get_db)
):
    """Obtiene todos los pagos del sistema"""
    query = db.query(Payment)
    
    if status_filter:
        query = query.filter(Payment.status == status_filter)
    
    if date_from:
        query = query.filter(Payment.created_at >= date_from)
    
    if date_to:
        query = query.filter(Payment.created_at <= date_to)
    
    total = query.count()
    payments = query.order_by(Payment.created_at.desc()).offset(skip).limit(limit).all()
    
    return {
        "total": total,
        "skip": skip,
        "limit": limit,
        "items": [
            {
                "id": p.id,
                "rental_id": p.rental_id,
                "amount": p.amount,
                "method": p.method,
                "status": p.status,
                "transaction_id": p.transaction_id,
                "created_at": p.created_at,
                "completed_at": p.completed_at
            }
            for p in payments
        ]
    }

@router.get("/pending")
async def get_pending_payments(
    current_admin: User = Depends(require_permission("manage_payments")),
    db: Session = Depends(get_db)
):
    """Obtiene pagos pendientes"""
    pending = db.query(Payment).filter(
        Payment.status == PaymentStatus.PENDING
    ).all()
    
    return [
        {
            "id": p.id,
            "rental_id": p.rental_id,
            "amount": p.amount,
            "method": p.method,
            "created_at": p.created_at,
            "days_pending": (datetime.utcnow() - p.created_at).days
        }
        for p in pending
    ]

@router.post("/{payment_id}/confirm")
async def confirm_payment(
    payment_id: int,
    current_admin: User = Depends(require_permission("manage_payments")),
    db: Session = Depends(get_db)
):
    """Confirma un pago manual"""
    payment = db.query(Payment).filter(Payment.id == payment_id).first()
    
    if not payment:
        raise HTTPException(status_code=404, detail="Pago no encontrado")
    
    payment.status = PaymentStatus.COMPLETED
    payment.completed_at = datetime.utcnow()
    db.commit()
    
    # Log
    admin_log = AdminLog(
        admin_id=current_admin.id,
        action="confirm_payment",
        entity_type="payment",
        entity_id=payment_id,
        details=f"Pago de S/ {payment.amount} confirmado"
    )
    db.add(admin_log)
    db.commit()
    
    return {"message": "Pago confirmado"}

@router.post("/{payment_id}/reject")
async def reject_payment(
    payment_id: int,
    reason: str,
    current_admin: User = Depends(require_permission("manage_payments")),
    db: Session = Depends(get_db)
):
    """Rechaza un pago"""
    payment = db.query(Payment).filter(Payment.id == payment_id).first()
    
    if not payment:
        raise HTTPException(status_code=404, detail="Pago no encontrado")
    
    payment.status = PaymentStatus.FAILED
    db.commit()
    
    # Log
    admin_log = AdminLog(
        admin_id=current_admin.id,
        action="reject_payment",
        entity_type="payment",
        entity_id=payment_id,
        details=f"Motivo: {reason}"
    )
    db.add(admin_log)
    db.commit()
    
    # Notificar al usuario
    rental = db.query(Rental).filter(Rental.id == payment.rental_id).first()
    if rental:
        await NotificationService.send_email(
            to_email=rental.user.email,
            subject="Tu Pago fue Rechazado",
            html_content=f"<h2>Pago Rechazado</h2><p>Tu pago de S/ {payment.amount} fue rechazado. Razón: {reason}</p>"
        )
    
    return {"message": "Pago rechazado"}

@router.post("/{payment_id}/refund")
async def refund_payment(
    payment_id: int,
    amount: Optional[float] = None,
    reason: str = "Reembolso solicitado",
    current_admin: User = Depends(require_permission("manage_payments")),
    db: Session = Depends(get_db)
):
    """Reembolsa un pago total o parcial"""
    payment = db.query(Payment).filter(Payment.id == payment_id).first()
    
    if not payment:
        raise HTTPException(status_code=404, detail="Pago no encontrado")
    
    refund_amount = amount or payment.amount
    
    # Procesar reembolso
    result = PaymentService.refund_payment(payment.transaction_id, refund_amount)
    
    if result.get("success"):
        payment.status = PaymentStatus.REFUNDED
        db.commit()
        
        # Log
        admin_log = AdminLog(
            admin_id=current_admin.id,
            action="refund_payment",
            entity_type="payment",
            entity_id=payment_id,
            details=f"Reembolso de S/ {refund_amount}. Razón: {reason}"
        )
        db.add(admin_log)
        db.commit()
        
        return {"message": "Pago reembolsado", "refund_id": result.get("refund_id")}
    
    raise HTTPException(status_code=500, detail="Error procesando reembolso")

@router.get("/statistics")
async def get_payment_statistics(
    date_from: Optional[datetime] = None,
    date_to: Optional[datetime] = None,
    current_admin: User = Depends(require_permission("manage_payments")),
    db: Session = Depends(get_db)
):
    """Obtiene estadísticas de pagos"""
    query = db.query(Payment)
    
    if date_from:
        query = query.filter(Payment.created_at >= date_from)
    if date_to:
        query = query.filter(Payment.created_at <= date_to)
    
    payments = query.all()
    
    total_amount = sum(p.amount for p in payments)
    completed = sum(p.amount for p in payments if p.status == PaymentStatus.COMPLETED)
    pending = sum(p.amount for p in payments if p.status == PaymentStatus.PENDING)
    failed = sum(p.amount for p in payments if p.status == PaymentStatus.FAILED)
    
    return {
        "total_transactions": len(payments),
        "total_amount": total_amount,
        "completed_amount": completed,
        "pending_amount": pending,
        "failed_amount": failed,
        "success_rate": (len([p for p in payments if p.status == PaymentStatus.COMPLETED]) / len(payments) * 100) if payments else 0
    }
