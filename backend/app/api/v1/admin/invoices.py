from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime
from typing import Optional

from app.db.database import get_db
from app.models.user import User, AdminLog
from app.models.payment import Invoice
from app.models.rental import Rental
from app.core.auth import get_current_admin, require_permission
from app.utils.helpers import generate_invoice_number

router = APIRouter(prefix="/admin/invoices", tags=["admin-invoices"])

@router.get("")
async def get_all_invoices(
    skip: int = 0,
    limit: int = 100,
    status_filter: Optional[str] = None,
    current_admin: User = Depends(require_permission("manage_payments")),
    db: Session = Depends(get_db)
):
    """Obtiene todas las facturas/boletas"""
    query = db.query(Invoice)
    
    if status_filter:
        query = query.filter(Invoice.status == status_filter)
    
    total = query.count()
    invoices = query.order_by(Invoice.emission_date.desc()).offset(skip).limit(limit).all()
    
    return {
        "total": total,
        "skip": skip,
        "limit": limit,
        "items": [
            {
                "id": i.id,
                "invoice_number": i.invoice_number,
                "type": i.invoice_type,
                "rental_id": i.rental_id,
                "subtotal": i.subtotal,
                "tax": i.tax,
                "total": i.total,
                "status": i.status,
                "emission_date": i.emission_date,
                "due_date": i.due_date
            }
            for i in invoices
        ]
    }

@router.post("/rental/{rental_id}/generate")
async def generate_invoice(
    rental_id: int,
    invoice_type: str = "boleta",  # boleta or factura
    current_admin: User = Depends(require_permission("manage_payments")),
    db: Session = Depends(get_db)
):
    """Genera una factura/boleta para un alquiler"""
    rental = db.query(Rental).filter(Rental.id == rental_id).first()
    
    if not rental:
        raise HTTPException(status_code=404, detail="Alquiler no encontrado")
    
    # Generar número de factura
    invoice_number = generate_invoice_number(series="F001" if invoice_type == "factura" else "B001")
    
    # Crear factura
    invoice = Invoice(
        rental_id=rental_id,
        company_id=rental.company_id,
        invoice_number=invoice_number,
        invoice_type=invoice_type,
        series="F001" if invoice_type == "factura" else "B001",
        subtotal=rental.subtotal,
        tax=rental.tax,
        total=rental.total_amount,
        status="draft",
        emission_date=datetime.utcnow()
    )
    
    db.add(invoice)
    db.commit()
    db.refresh(invoice)
    
    # Log
    admin_log = AdminLog(
        admin_id=current_admin.id,
        action="generate_invoice",
        entity_type="invoice",
        entity_id=invoice.id,
        details=f"Factura {invoice_number} generada para alquiler {rental_id}"
    )
    db.add(admin_log)
    db.commit()
    
    return {
        "id": invoice.id,
        "invoice_number": invoice.invoice_number,
        "status": "draft",
        "total": invoice.total
    }

@router.post("/{invoice_id}/send")
async def send_invoice(
    invoice_id: int,
    current_admin: User = Depends(require_permission("manage_payments")),
    db: Session = Depends(get_db)
):
    """Envía una factura al cliente"""
    invoice = db.query(Invoice).filter(Invoice.id == invoice_id).first()
    
    if not invoice:
        raise HTTPException(status_code=404, detail="Factura no encontrada")
    
    # TODO: Integración con PSE/OSE para envío oficial
    
    invoice.status = "sent"
    db.commit()
    
    return {"message": "Factura enviada"}

@router.post("/{invoice_id}/cancel")
async def cancel_invoice(
    invoice_id: int,
    reason: str,
    current_admin: User = Depends(require_permission("manage_payments")),
    db: Session = Depends(get_db)
):
    """Cancela una factura"""
    invoice = db.query(Invoice).filter(Invoice.id == invoice_id).first()
    
    if not invoice:
        raise HTTPException(status_code=404, detail="Factura no encontrada")
    
    invoice.status = "cancelled"
    db.commit()
    
    # Log
    admin_log = AdminLog(
        admin_id=current_admin.id,
        action="cancel_invoice",
        entity_type="invoice",
        entity_id=invoice_id,
        details=f"Razón: {reason}"
    )
    db.add(admin_log)
    db.commit()
    
    return {"message": "Factura cancelada"}
