from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import Optional

from app.db.database import get_db
from app.models.user import User
from app.models.rental import Rental, RentalStatus
from app.models.payment import Payment, PaymentStatus, Invoice
from app.models.company import Company, CompanyStatus
from app.core.auth import get_current_admin, require_permission

router = APIRouter(prefix="/admin/reports", tags=["admin-reports"])

@router.get("/financial")
async def get_financial_report(
    date_from: Optional[datetime] = None,
    date_to: Optional[datetime] = None,
    current_admin: User = Depends(require_permission("view_analytics")),
    db: Session = Depends(get_db)
):
    """Obtiene reporte financiero del período"""
    if not date_from:
        date_from = datetime.utcnow() - timedelta(days=30)
    if not date_to:
        date_to = datetime.utcnow()
    
    rentals = db.query(Rental).filter(
        Rental.created_at >= date_from,
        Rental.created_at <= date_to
    ).all()
    
    payments = db.query(Payment).filter(
        Payment.created_at >= date_from,
        Payment.created_at <= date_to
    ).all()
    
    total_revenue = sum(r.total_amount for r in rentals)
    completed_payments = sum(p.amount for p in payments if p.status == PaymentStatus.COMPLETED)
    pending_payments = sum(p.amount for p in payments if p.status == PaymentStatus.PENDING)
    
    return {
        "period": {
            "from": date_from,
            "to": date_to
        },
        "rentals": {
            "total": len(rentals),
            "completed": len([r for r in rentals if r.status == RentalStatus.COMPLETED]),
            "cancelled": len([r for r in rentals if r.status == RentalStatus.CANCELLED])
        },
        "revenue": {
            "total": total_revenue,
            "completed": completed_payments,
            "pending": pending_payments
        },
        "average_rental_value": total_revenue / len(rentals) if rentals else 0
    }

@router.get("/users")
async def get_users_report(
    current_admin: User = Depends(require_permission("view_analytics")),
    db: Session = Depends(get_db)
):
    """Obtiene reporte de usuarios"""
    from app.models.user import User as UserModel, UserRole
    
    total_users = db.query(UserModel).filter(UserModel.is_admin == False).count()
    customers = db.query(UserModel).filter(UserModel.role == UserRole.CUSTOMER).count()
    owners = db.query(UserModel).filter(UserModel.role == UserRole.OWNER).count()
    companies = db.query(Company).filter(Company.status == CompanyStatus.VERIFIED).count()
    
    return {
        "total_users": total_users,
        "customers": customers,
        "owners": owners,
        "companies": companies,
        "verification_rate": (total_users / total_users * 100) if total_users > 0 else 0
    }

@router.get("/rentals")
async def get_rentals_report(
    date_from: Optional[datetime] = None,
    date_to: Optional[datetime] = None,
    current_admin: User = Depends(require_permission("view_analytics")),
    db: Session = Depends(get_db)
):
    """Obtiene reporte de alquileres"""
    if not date_from:
        date_from = datetime.utcnow() - timedelta(days=90)
    if not date_to:
        date_to = datetime.utcnow()
    
    rentals = db.query(Rental).filter(
        Rental.created_at >= date_from,
        Rental.created_at <= date_to
    ).all()
    
    return {
        "total_rentals": len(rentals),
        "by_status": {
            "active": len([r for r in rentals if r.status == RentalStatus.ACTIVE]),
            "completed": len([r for r in rentals if r.status == RentalStatus.COMPLETED]),
            "cancelled": len([r for r in rentals if r.status == RentalStatus.CANCELLED])
        },
        "by_type": {
            "b2c": len([r for r in rentals if r.rental_type == "B2C"]),
            "b2b": len([r for r in rentals if r.rental_type == "B2B"])
        },
        "average_duration_days": sum(
            (r.end_date - r.start_date).days for r in rentals
        ) / len(rentals) if rentals else 0
    }

@router.get("/export/csv")
async def export_report_csv(
    report_type: str,
    date_from: Optional[datetime] = None,
    date_to: Optional[datetime] = None,
    current_admin: User = Depends(require_permission("view_analytics")),
    db: Session = Depends(get_db)
):
    """Exporta reporte a CSV"""
    # TODO: Implementar exportación a CSV
    return {"message": "Exportación en progreso", "format": "csv"}
